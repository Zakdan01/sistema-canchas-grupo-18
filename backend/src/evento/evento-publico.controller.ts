import { Controller, Get } from '@nestjs/common';
import { EventoService } from './evento.service';

/** Solo lectura y sin datos personales: cartelera pública visible antes de iniciar sesión. */
@Controller('public/eventos')
export class EventoPublicoController {
  constructor(private readonly eventoService: EventoService) {}

  @Get()
  listarPublicos() {
    return this.eventoService.findPublicos();
  }
}
