# Ignis

A bot for the chat platform [Nerimity](https://nerimity.com/).

__Note that Ignis is still in alpha__

## Functionality

Ignis is meant to be used in servers where the users can do textbased roleplay. Each user can create up to 10 profiles and accumulate experience from writing in designated channels in the server. The bot also have a roll dice command.

Ignis is an ongoing project, and all planned features have not been implemented yet.

## Installation

### Dependencies

- Docker
- Node.js (v25 or higher)
- npm
- Typescript

### Instructions

1. Clone repository
2. Create a copy of .env.example with the name .env (make sure to change the postgres password!)
3. Start the docker container with the database: `docker compose up -d postgres`
4. Install dependencies: `npm ci`
5. Build the bot: `npm run build`
6. Start the bot: `npm start`
