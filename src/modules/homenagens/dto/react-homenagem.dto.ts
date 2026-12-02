import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class ReactHomenagemDto {
  @IsString()
  @IsNotEmpty({ message: 'Informe um emoji para reagir.' })
  @MaxLength(16)
  emoji!: string;
}
