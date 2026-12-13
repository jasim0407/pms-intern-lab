import { Module } from "@nestjs/common"
import { BookingsModule } from "../bookings/bookings.module"
import { ChannelController } from "./channel.controller"
import { ChannelService } from "./channel.service"

@Module({
  imports: [BookingsModule],
  controllers: [ChannelController],
  providers: [ChannelService],
})
export class ChannelModule {}


