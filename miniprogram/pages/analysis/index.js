const reportService = require('../../services/report');

Page({
  data: {
    years: [],
    yearIndex: 0,
    selectedYear: '',
    report: null,
    stats: null,
    groups: {
      better: [],
      worse: [],
      stable: [],
      persistent: []
    },
    suggestions: [],
    loading: true,
    error: ''
  },

  onShow() {
    this.loadYearsAndAnalysis();
  },

  loadYearsAndAnalysis() {
    this.setData({
      loading: true,
      error: ''
    });
    reportService.getAvailableYears().then((years) => {
      const selectedYear = this.data.selectedYear || years[0] || '';
      this.setData({
        years,
        selectedYear,
        yearIndex: Math.max(years.indexOf(selectedYear), 0)
      });
      if (!selectedYear) {
        this.setData({
          report: null,
          stats: null,
          suggestions: [],
          loading: false
        });
        return null;
      }

      return this.loadAnalysis(selectedYear);
    }).catch(() => {
      this.setData({
        loading: false,
        error: '年度分析加载失败'
      });
    });
  },

  loadAnalysis(year) {
    return reportService.getYearlyAnalysis(Number(year)).then((result) => {
      this.setData({
        report: result.report,
        stats: result.stats,
        groups: {
          better: result.better || [],
          worse: result.worse || [],
          stable: result.stable || [],
          persistent: result.persistent || []
        },
        suggestions: result.suggestions || [],
        loading: false
      });
    }).catch(() => {
      this.setData({
        loading: false,
        error: '年度分析加载失败'
      });
    });
  },

  onYearChange(event) {
    const selectedYear = this.data.years[event.detail.value];
    this.setData({
      selectedYear,
      yearIndex: Number(event.detail.value),
      loading: true
    });
    this.loadAnalysis(selectedYear);
  }
});
