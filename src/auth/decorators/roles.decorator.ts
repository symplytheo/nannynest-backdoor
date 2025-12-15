import { SetMetadata } from "@nestjs/common";
import { UserRole } from "../interfaces/auth.interface";

export const Roles = (...roles: UserRole[]) => SetMetadata("roles", roles);
