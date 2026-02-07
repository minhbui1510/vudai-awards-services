
import { Controller, Post, Body } from '@nestjs/common';
import { HoroscopeService } from './horoscope.service';
import { CreateHoroscopeDto } from './horoscope.interface';

@Controller('horoscope')
export class HoroscopeController {
    constructor(private readonly horoscopeService: HoroscopeService) { }

    @Post('generate')
    async generate(@Body() dto: CreateHoroscopeDto) {
        return this.horoscopeService.generateHoroscope(dto);
    }
}
