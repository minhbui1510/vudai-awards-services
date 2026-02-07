import { Injectable } from '@nestjs/common';
import {
  CreateHoroscopeDto,
  HoroscopeData,
  House,
  Star,
  Hanh,
} from './horoscope.interface';
import { astro } from 'iztro';

type GenderName = 'Nam' | 'Nữ' | 'Male' | 'Female';

interface IztroStar {
  name: string;
  type: string;
  brightness?: string;
}

@Injectable()
export class HoroscopeService {
  public async generateHoroscope(
    dto: CreateHoroscopeDto,
  ): Promise<HoroscopeData> {
    const { year, month, day, hour } = dto;

    // 1. Prepare Input for Iztro
    let timeIndex = 0;
    if (hour >= 23) timeIndex = 12;
    else if (hour < 1) timeIndex = 0;
    else timeIndex = Math.floor((hour + 1) / 2);

    // Gender: Iztro 'vi-VN' -> 'Nam' or 'Nữ'
    const genderName: GenderName = dto.gender === 'Nam' ? 'Nam' : 'Nữ';
    const solarDateStr = `${year}-${month}-${day}`;

    // 2. Generate Astrolabe
    const astrolabe = astro.bySolar(
      solarDateStr,
      timeIndex,
      genderName,
      true,
      'vi-VN',
    );

    // 3. Map to HoroscopeData
    const houses: House[] = astrolabe.palaces.map((p) => {
      const chinhTinh: Star[] = [];
      const phuTinh: Star[] = [];

      // Helper to process stars
      const processStar = (s: IztroStar, target: Star[]) => {
        let type: 'ChinhTinh' | 'PhuTinh' | 'SatTinh' | 'CatTinh' | 'TapDieu' =
          'PhuTinh';
        const typeMap: Record<
          string,
          'ChinhTinh' | 'PhuTinh' | 'SatTinh' | 'CatTinh' | 'TapDieu'
        > = {
          major: 'ChinhTinh',
          soft: 'CatTinh', // Van Xuong, Van Khuc...
          tough: 'SatTinh', // Kinh Duong, Da La...
          adjective: 'PhuTinh', // Tap Dieu
          flower: 'CatTinh', // Dao Hoa
          helper: 'CatTinh', // Ta Phu
          lucun: 'CatTinh', // Loc Ton
          tianma: 'CatTinh', // Thien Ma
        };

        if (typeMap[s.type]) type = typeMap[s.type];

        // Specific overrides if needed
        if (['Tuần', 'Triệt'].includes(s.name)) {
          type = 'SatTinh'; // Tuan/Triet handled as Sat Tinh or Modifier
        }

        target.push({
          id: s.name,
          name: s.name,
          hanh: this.getStarHanh(s.name),
          type: type,
          dacTinh: s.brightness as any, // 'Miếu', 'Hãm'... - specific type casting or mapping can be added if needed
        });
      };

      p.majorStars.forEach((s: any) => processStar(s, chinhTinh));
      p.minorStars.forEach((s: any) => processStar(s, phuTinh));
      p.adjectiveStars.forEach((s: any) => processStar(s, phuTinh));

      // Add 12-circle stars matching Iztro properties
      if (p.changsheng12)
        phuTinh.push({
          id: `ts-${p.index}`,
          name: p.changsheng12,
          hanh: Hanh.THUY,
          type: 'TapDieu',
        });
      if (p.boshi12)
        phuTinh.push({
          id: `bs-${p.index}`,
          name: p.boshi12,
          hanh: Hanh.KIM,
          type: 'TapDieu',
        });
      if (p.jiangqian12)
        phuTinh.push({
          id: `jq-${p.index}`,
          name: p.jiangqian12,
          hanh: Hanh.HOA,
          type: 'TapDieu',
        });
      if (p.suiqian12)
        phuTinh.push({
          id: `sq-${p.index}`,
          name: p.suiqian12,
          hanh: Hanh.HOA,
          type: 'TapDieu',
        });

      return {
        index: p.index,
        name: p.name,
        can: p.heavenlyStem,
        chi: p.earthlyBranch,
        chinhTinh,
        phuTinh,
        daiHan: p.decadal.range[0],
        // Ages is array of numbers. Display as string list.
        // Limit length to avoid overcrowding? usually 3-4 ages.
        tieuHan: p.ages.join(', '),
      };
    });

    return {
      metadata: {
        namSinh: astrolabe.rawDates.lunarDate.lunarYear,
        canChi: astrolabe.chineseDate,
        gioiTinh: dto.gender,
        banMenh: astrolabe.fiveElementsClass,
        cuc: astrolabe.fiveElementsClass,
        chuMenh: astrolabe.soul,
        chuThan: astrolabe.body,
        generatedAt: new Date(),
      },
      houses: houses,
    };
  }

  private getStarHanh(name: string): Hanh {
    // Simple map for Major Stars.
    const map: Record<string, Hanh> = {
      'Tử Vi': Hanh.THO,
      'Thiên Cơ': Hanh.MOC,
      'Thái Dương': Hanh.HOA,
      'Vũ Khúc': Hanh.KIM,
      'Thiên Đồng': Hanh.THUY,
      'Liêm Trinh': Hanh.HOA,
      'Thiên Phủ': Hanh.THO,
      'Thái Âm': Hanh.THUY,
      'Tham Lang': Hanh.THUY,
      'Cự Môn': Hanh.THUY,
      'Thiên Tướng': Hanh.THUY,
      'Thiên Lương': Hanh.MOC,
      'Thất Sát': Hanh.KIM,
      'Phá Quân': Hanh.THUY,
      // Luc Sat & Others (Common ones)
      'Kình Dương': Hanh.KIM,
      'Đà La': Hanh.KIM,
      'Địa Không': Hanh.HOA,
      'Địa Kiếp': Hanh.HOA,
      'Hỏa Tinh': Hanh.HOA,
      'Linh Tinh': Hanh.HOA,
      'Văn Xương': Hanh.KIM,
      'Văn Khúc': Hanh.THUY,
      'Tả Phù': Hanh.THO,
      'Hữu Bật': Hanh.THO,
      'Thiên Khôi': Hanh.HOA,
      'Thiên Việt': Hanh.HOA,
      'Lộc Tồn': Hanh.THO,
      'Thiên Mã': Hanh.HOA,
    };
    return map[name] || Hanh.KIM; // Default
  }
}
