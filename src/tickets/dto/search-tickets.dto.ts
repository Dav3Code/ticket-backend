import { IsOptional, IsString } from 'class-validator';

export class SearchTicketsDto {
  @IsString()
  bbox: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  stationCode?: string;

  @IsOptional()
  @IsString()
  utilityType?: string;

  //bonus point pagination
  page?: number;
  limit?: number;
}