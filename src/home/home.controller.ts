import { Get,Controller } from "@nestjs/common";
import { HomeService } from "./home.service";

@Controller("/home")
export class HomeController{
    constructor(private readonly homeservice:HomeService){}

        @Get()
        getHome(): string{
            return this.homeservice.getHome();
        
    }
}