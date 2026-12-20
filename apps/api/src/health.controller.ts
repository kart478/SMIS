import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";

@ApiTags("health")
@Controller("health")
export class HealthController {
  @Get()
  @ApiOperation({ summary: "Check API process liveness" })
  @ApiResponse({ status: 200, schema: { example: { status: "ok" } } })
  getHealth() {
    return { status: "ok" };
  }
}
