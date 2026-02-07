
export enum Hanh {
    KIM = 'Kim',
    MOC = 'Moc',
    THUY = 'Thuy',
    HOA = 'Hoa',
    THO = 'Tho',
}

export enum AmDuong {
    AM = 'Am',
    DUONG = 'Duong',
}

export enum GioiTinh {
    NAM = 'Nam',
    NU = 'Nu',
}

export interface Star {
    id: string;
    name: string;
    hanh: Hanh;
    type: 'ChinhTinh' | 'PhuTinh' | 'SatTinh' | 'CatTinh' | 'TapDieu';
    dacTinh?: 'Mieu' | 'Vuong' | 'Dac' | 'Binh' | 'Ham'; // Miếu địa, Vượng địa, Đắc địa, Bình hòa, Hãm địa
    description?: string; // For tooltip
}

export interface House {
    index: number; // 0-11 (Tý - Hợi)
    name: string; // Tên cung (Mệnh, Phụ Mẫu, Phúc Đức...)
    can: string; // Can của cung (Giáp, Ất...)
    chi: string; // Chi của cung (Tý, Sửu...)
    chinhTinh: Star[];
    phuTinh: Star[];
    tuanTriet?: boolean; // Có Tuần/Triệt hay không
    daiHan?: number; // Tuổi đại hạn (e.g., 14, 24...)
    tieuHan?: string; // Tên năm tiểu hạn
}

export interface HoroscopeMetadata {
    namSinh: number;
    canChi: string; // Ví dụ: Giáp Thìn
    gioiTinh: GioiTinh;
    banMenh: string; // Ví dụ: Phú Đăng Hỏa
    cuc: string; // Ví dụ: Hỏa Lục Cục
    chuMenh: string; // Sao chủ mệnh
    chuThan: string; // Sao chủ thân
    generatedAt: Date;
}

export interface HoroscopeData {
    metadata: HoroscopeMetadata;
    houses: House[]; // Mảng 12 cung
}

export class CreateHoroscopeDto {
    day: number;
    month: number;
    year: number;
    hour: number;
    minute: number;
    gender: GioiTinh;
    isLunar: boolean;
}
