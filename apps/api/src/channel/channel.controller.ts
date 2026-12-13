import {
  Controller,
  Headers,
  Inject,
  Param,
  Post,
  Req,
} from "@nestjs/common"
import type { FastifyRequest } from "fastify"
import { ChannelService } from "./channel.service"

@Controller("webhooks")
export class ChannelController {
  constructor(
  @Inject(ChannelService)
  private readonly channelService: ChannelService,
) {}

  @Post("channel/:code")
  async inbound(
    @Param("code") code: string,
    @Headers("x-channel-timestamp") timestamp: string | undefined,
    @Headers("x-channel-signature") signature: string | undefined,
    @Req() request: FastifyRequest & { rawBody?: Buffer },
  ) {
    this.channelService.verifyWebhook(
      timestamp,
      signature,
      request.rawBody,
    )

        return this.channelService.receiveEvent(code, request.body)
  }
}
