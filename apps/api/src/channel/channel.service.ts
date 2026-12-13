import { Inject, Injectable } from "@nestjs/common"
import { and, eq } from "drizzle-orm"
import type { Database } from "@pms/db"
import { channels, channelEvents } from "@pms/db"
import { channelEvent } from "@pms/contracts"
import { DRIZZLE } from "../db.module"
import { verifySignature } from "../common/signature"
import { DomainError } from "../common/domain-error"

@Injectable()
export class ChannelService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  verifyWebhook(
    timestamp: string | undefined,
    signature: string | undefined,
    rawBody: Buffer | undefined,
  ): void {
    if (!timestamp || !signature || !rawBody) {
      throw new DomainError(
        "bad_signature",
        "Missing webhook signature information",
        401,
      )
    }

    const secret = process.env.CHANNEL_WEBHOOK_SECRET ?? "dev-shared-secret"

    const valid = verifySignature(
      secret,
      timestamp,
      rawBody.toString("utf8"),
      signature,
    )

    if (!valid) {
      throw new DomainError("bad_signature", "Invalid webhook signature", 401)
    }
  }

  async receiveEvent(code: string, body: unknown) {
    const parsed = channelEvent.safeParse(body)

    if (!parsed.success) {
      throw new DomainError(
        "invalid_event",
        "Invalid channel event payload",
        422,
      )
    }

    const [channel] = await this.db
      .select()
      .from(channels)
      .where(eq(channels.code, code))
      .limit(1)

    if (!channel) {
      throw new DomainError("channel_unknown", "Unknown channel", 404)
    }

    const event = parsed.data

    const [existing] = await this.db
      .select()
      .from(channelEvents)
      .where(
        and(
          eq(channelEvents.channelId, channel.id),
          eq(channelEvents.eventId, event.event_id),
        ),
      )
      .limit(1)

    if (existing) {
      return { status: "duplicate" }
    }

    await this.db.insert(channelEvents).values({
      channelId: channel.id,
      eventId: event.event_id,
      eventType: event.event_type,
      payload: event,
      status: "pending",
    })

    return { status: "received" }
  }
}