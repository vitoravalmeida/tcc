import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { SuspensionDuration } from '../enum/suspension-duration.enum';



export class SuspendUserDto {
    @IsEnum(SuspensionDuration)
    duration: SuspensionDuration;

    @IsString()
    @IsNotEmpty()
    @MaxLength(1000)
    reason: string;
}