"use client";

import { useQuery } from "@tanstack/react-query";
import { academicYearService } from "@/services/api/academic-year.service";

export function useAcademicYears() {
  return useQuery({ queryKey: ["academic-years"], queryFn: academicYearService.list });
}
