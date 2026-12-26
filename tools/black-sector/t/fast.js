// the same room server with short rounds, only for tests
const B=require('/home/user/games/server/sector-sim.js');B.TIME.prep=5;B.TIME.act=+process.env.ACT||14;process.env.PORT=process.env.FP||8898;require('/home/user/games/server/server.js');
