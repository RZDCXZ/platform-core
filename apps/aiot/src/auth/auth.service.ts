import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

interface SignAccessTokenOption {
  expiresIn?: string;
}

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  signAccessToken(payload: any, options?: SignAccessTokenOption) {
    return this.jwtService.sign(payload, options);
  }
}
