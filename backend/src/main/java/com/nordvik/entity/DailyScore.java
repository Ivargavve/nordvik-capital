package com.nordvik.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "daily_score")
public class DailyScore {

    @Id
    @Column(name = "day")
    private int day;

    @Column(name = "performance_pts")
    private int performancePts;

    @Column(name = "compliance_pts")
    private int compliancePts;

    @Column(name = "efficiency_pts")
    private int efficiencyPts;

    @Column(name = "reconciliation_pts")
    private int reconciliationPts;

    protected DailyScore() {}

    public DailyScore(int day, int performancePts, int compliancePts, int efficiencyPts, int reconciliationPts) {
        this.day = day;
        this.performancePts = performancePts;
        this.compliancePts = compliancePts;
        this.efficiencyPts = efficiencyPts;
        this.reconciliationPts = reconciliationPts;
    }

    public int getDay()               { return day; }
    public int getPerformancePts()    { return performancePts; }
    public int getCompliancePts()     { return compliancePts; }
    public int getEfficiencyPts()     { return efficiencyPts; }
    public int getReconciliationPts() { return reconciliationPts; }
    public int getTotal() { return performancePts + compliancePts + efficiencyPts + reconciliationPts; }
}
