import { Controller, Get, Post, Param, Body } from '@nestjs/common';

@Controller('users')
export class UsersController {
  /** List all users */
  @Get()
  findAll() {
    return [];
  }

  /** Get one user */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return { id };
  }

  /** Create user */
  @Post()
  create(@Body() body: { name: string }) {
    return body;
  }
}
