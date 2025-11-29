package com.elitelms.lms.service;

import com.elitelms.lms.dto.DailySalesDTO;
import com.elitelms.lms.dto.SalesSummaryDTO;
import com.elitelms.lms.dto.TopCourseDTO;
import com.elitelms.lms.dto.VentaDTO;

import java.util.List;


public interface VentaService  {
    VentaDTO purchaseCourse(Long userId, Long courseId, Double amount);
    SalesSummaryDTO getSalesSummary();
    List<DailySalesDTO> getDailySales(int daysBack);
    List<TopCourseDTO> getTopCourses(int daysBack, int limit);
}
