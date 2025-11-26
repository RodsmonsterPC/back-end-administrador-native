import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import typeDefs from "./db/schema.js";
import resolvers from "./db/resolver.js";
import conectarDB from "./config/db.js";
import "dotenv/config";
import jwt from 'jsonwebtoken'
import "dotenv/config";

await conectarDB()

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const { url } = await startStandaloneServer(server, {
  listen: { port: process.env.PORT || 4000 },
   context: async ({ req }) => {

    

    const token = req.headers['authorization'] || "";
   if(token){
    try {
      const usuario = jwt.verify(token.replace('Bearer ', ''), process.env.SECRET)
      return usuario
    } catch (error) {
      console.log(error)
    }
   }
    return {
      token: req.headers.authorization || ""
    };
  }
});

console.log(`🚀 Servidor listo en: ${url}`);
