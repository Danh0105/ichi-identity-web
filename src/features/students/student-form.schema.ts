import { z } from "zod";

export const studentFormSchema = z.object({
  displayName: z.string().min(1, "Vui lòng nhập họ tên"),
  email: z.string().email("Email không hợp lệ").or(z.literal("")).optional(),
  dateOfBirth: z.string().min(1, "Vui lòng chọn ngày sinh"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  schoolId: z.string().min(1, "Vui lòng chọn trường"),
  classId: z.string().min(1, "Vui lòng chọn lớp"),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
});
