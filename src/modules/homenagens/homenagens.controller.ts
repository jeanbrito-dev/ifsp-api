import {
  Body,
  Controller,
  Delete,
  ExecutionContext,
  Get,
  HttpCode,
  Injectable,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser, type AuthUser } from '../users/decorators/current-user.decorator.js';
import { CreateHomenagemDto } from './dto/create-homenagem.dto.js';
import { QueryHomenagemDto } from './dto/query-homenagem.dto.js';
import { ReactHomenagemDto } from './dto/react-homenagem.dto.js';
import { UpdateHomenagemDto } from './dto/update-homenagem.dto.js';
import { HomenagensService } from './homenagens.service.js';

@Injectable()
class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  override canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  override handleRequest<TUser = AuthUser | null>(_err: unknown, user: TUser): TUser {
    return (user || null) as TUser;
  }
}

@ApiTags('Homenagens')
@Controller('homenagens')
export class HomenagensController {
  constructor(private readonly service: HomenagensService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  findAll(@Query() query: QueryHomenagemDto, @Req() req: { user?: AuthUser | null }) {
    return this.service.findAll(query, req.user?.id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user?: AuthUser | null },
  ) {
    return this.service.findOne(id, req.user?.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/reactions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Adiciona ou altera a reação (emoji) do usuário na homenagem' })
  setReaction(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReactHomenagemDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.setReaction(id, user.id, dto.emoji);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/reactions/:emoji')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove a reação (emoji) do usuário na homenagem' })
  removeReaction(
    @Param('id', ParseIntPipe) id: number,
    @Param('emoji') emoji: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.service.removeReaction(id, user.id, decodeURIComponent(emoji));
  }

  @Post() // TODO: proteger com admin
  create(@Body() dto: CreateHomenagemDto) {
    return this.service.create(dto);
  }

  @Put(':id') // TODO: proteger com admin
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHomenagemDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id') // TODO: proteger com admin
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
