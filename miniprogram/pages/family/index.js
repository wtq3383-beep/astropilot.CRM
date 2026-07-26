/* ============================================================
   家庭档案 — 康档管家
   数据同步：admin.js + members.js + reports.js
   ============================================================ */

var memberStore = require('../../utils/members');
var adminStore = require('../../utils/admin');
var userStorage = require('../../utils/userStorage');
var reportStore = require('../../utils/reports');
var permissions = require('../../utils/permissions');

/* ---- 工具函数 ---- */

function countReports(reports, memberId) {
  return (Array.isArray(reports) ? reports : []).filter(function (item) {
    return String(item.memberId || '') === String(memberId || '');
  }).length;
}

function smokingLabel(value) {
  var map = { never: '不吸烟', occasionally: '偶尔吸', often: '经常吸' };
  return map[value] || value || '不吸烟';
}

function drinkingLabel(value) {
  var map = { never: '不饮酒', occasionally: '偶尔饮', often: '经常饮' };
  return map[value] || value || '不饮酒';
}

function historyCount(member) {
  var tags = Array.isArray(member.riskTags) ? member.riskTags : [];
  return tags.length;
}

function buildMemberCard(item, index, activeId, reports, canManage) {
  var name = item.name || item.displayName || '家庭成员';
  var id = item.id || ('member_' + index);
  var reportCount = countReports(reports, id) || Number(item.reportCount || 0);
  var isCurrent = String(id) === String(activeId);
  var riskLevel = item.riskLevel || (Number(item.abnormalCount || 0) > 0 ? 'medium' : 'low');
  var historyCountVal = historyCount(item);
  var smokeText = userStorage.SMOKING_MAP[item.smoking] || smokingLabel(item.smoking);
  var drinkText = userStorage.DRINKING_MAP[item.drinking] || drinkingLabel(item.drinking);

  return {
    id: id,
    displayName: name,
    relation: item.relation || '成员',
    avatar: item.avatar || '',
    avatarLetter: memberStore.getAvatarLetter(item),
    isCurrent: isCurrent,
    latestText: reportCount ? '最近报告已归档 ' + reportCount + ' 份' : '暂无归档报告',
    reportCount: reportCount,
    statusText: riskLevel === 'low' ? '正常' : '需复查',
    riskLevel: riskLevel,
    historyText: '病史 ' + historyCountVal + ' 项 · ' + smokeText + ' · ' + drinkText,
    rawIndex: index
    ,
    roleKey: item.roleKey,
    roleLabel: item.roleLabel,
    showRoleBadge: item.roleKey === permissions.ROLE_OWNER || item.roleKey === permissions.ROLE_CO_ADMIN,
    canOperate: canManage && !(permissions.getCurrentRole() === permissions.ROLE_CO_ADMIN && item.roleKey === permissions.ROLE_OWNER)
  };
}

Page({
  data: {
    members: [],
    memberCards: [],
    reports: [],
    hasMembers: false,
    memberCount: 0,
    activeMemberId: '',
    showMemberActions: false,
    actionMember: null,
    memberActions: [
      { key: 'edit', text: '编辑成员' },
      { key: 'unbind', text: '解除绑定', danger: true }
    ],
    canInvite: false,
    canManageMembers: false,
    inviteToken: ''
  },

  onLoad: function (options) {
    wx.setNavigationBarTitle({ title: '家庭档案' });
    if (options && options.familyInvite) {
      var accepted = permissions.acceptInvite(options.familyInvite);
      wx.showModal({
        title: accepted.success ? '授权成功' : '无法接受邀请',
        content: accepted.success ? '你已成为协同管理员，可管理成员、归档报告并导出单人健康数据。' : accepted.message,
        showCancel: false
      });
    }
  },

  noop: function () {},

  onShow: function () {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    this.loadMembers();
  },

  onPullDownRefresh: function () {
    this.loadMembers();
    wx.stopPullDownRefresh();
  },

  /* ---- 数据加载 ---- */

  loadMembers: function () {
    var u = userStorage.getUser();
    var adminInfo = adminStore.readAdminProfile();
    var members = adminStore.syncAdminToMembers(memberStore.readMembers(), adminInfo);
    /* userStorage 补充本人成员的 riskTags/allergies 等扩展字段 */
    for (var i = 0; i < members.length; i++) {
      if (members[i].relation === '本人' || members[i].id === 'admin_self') {
        members[i].smoking = u.smoking;
        members[i].drinking = u.drinking;
        members[i].riskTags = u.riskTags;
        members[i].allergies = u.allergies;
      }
    }
    members = memberStore.saveMembers(members);
    var reports = reportStore.readReports();
    var activeId = memberStore.getActiveMemberId(members);
    var self = this;
    var canManage = permissions.can('manageMembers');

    var memberCards = members.map(function (item, index) {
      return buildMemberCard(item, index, activeId, reports, canManage);
    });

    this.setData({
      members: members,
      memberCards: memberCards,
      reports: reports,
      hasMembers: members.length > 0,
      memberCount: members.length,
      activeMemberId: activeId || ''
      ,
      canInvite: permissions.can('inviteCoAdmin'),
      canManageMembers: canManage
    });
  },

  /* ---- 交互事件 ---- */

  /* 邀请家人 */
  onInvite: function () {
    if (!permissions.can('inviteCoAdmin')) return;
    var token = permissions.createCoAdminInvite();
    this.setData({ inviteToken: token });
    wx.showModal({
      title: '邀请家人协同管理',
      content: '点击卡片右侧“分享邀请”，家人接受后将获得成员管理、OCR归档和单人报告导出权限。邀请7天内有效。',
      confirmText: '知道了',
      showCancel: false
    });
  },

  onShareAppMessage: function () {
    var token = this.data.inviteToken || permissions.createCoAdminInvite();
    return {
      title: '邀请你协同管理家庭健康档案',
      path: '/pages/family/index?familyInvite=' + token
    };
  },

  /* 点击成员卡片 → 跳转详情 */
  onMemberTap: function (event) {
    var id = event.currentTarget.dataset.id;
    if (!id) return;
    memberStore.setActiveMemberId(id);
    this.setData({ activeMemberId: id });
    wx.navigateTo({
      url: '/pages/profile-detail/index?id=' + encodeURIComponent(id),
      fail: function () {
        wx.showToast({ title: '成员详情暂不可用', icon: 'none' });
      }
    });
  },

  /* 点击更多按钮 → ActionSheet */
  onMemberMore: function (event) {
    var id = event.currentTarget.dataset.id;
    var name = event.currentTarget.dataset.name || '成员';

    if (!id) {
      wx.showToast({ title: '成员ID无效', icon: 'none' });
      return;
    }
    if (!permissions.can('manageMembers')) return;
    var actions = [{ key: 'edit', text: '编辑成员' }];
    if (permissions.can('unbindMembers') && String(id) !== adminStore.ADMIN_ID) {
      actions.push({ key: 'unbind', text: '解除绑定', danger: true });
    }
    this.setData({
      showMemberActions: true,
      actionMember: { id: id, name: name },
      memberActions: actions
    });
  },

  onCloseMemberActions: function () {
    this.setData({ showMemberActions: false, actionMember: null });
  },

  onMemberActionSelect: function (event) {
    var self = this;
    var action = event.detail.key;
    var member = this.data.actionMember;
    this.onCloseMemberActions();
    if (!member) return;
    if (action === 'edit') {
      wx.navigateTo({ url: '/pages/family/edit/index?id=' + encodeURIComponent(member.id) });
      return;
    }
    if (String(member.id) === adminStore.ADMIN_ID) {
      wx.showModal({ title: '无法解绑', content: '管理员主账号不可解绑。如需修改信息，请选择「编辑成员」。', showCancel: false });
      return;
    }
    wx.showModal({
      title: '确认解绑',
      content: '将移除 ' + member.name + ' 的家庭健康档案，相关报告数据将保留但不再关联。',
      confirmText: '解绑',
      confirmColor: '#d9473f',
      success: function (result) {
        if (!result.confirm) return;
        var members = self.data.members.slice();
        var index = memberStore.findMemberIndex(members, member.id);
        if (index < 0) return;
        members.splice(index, 1);
        memberStore.saveMembers(members);
        self.loadMembers();
        wx.showToast({ title: '已解绑', icon: 'success' });
      }
    });
  },

  /* 添加成员 */
  onAddMember: function () {
    if (!permissions.can('manageMembers')) return;
    wx.navigateTo({
      url: '/pages/family/edit/index',
      fail: function () {
        wx.showToast({ title: '新增成员页暂不可用', icon: 'none' });
      }
    });
  }
});
