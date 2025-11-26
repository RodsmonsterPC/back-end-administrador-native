import Usuario from "../models/Usuario.js";
import Proyecto from "../models/Proyecto.js";
import Tarea from "../models/Tareas.js";
import bcrypt from 'bcrypt'
import "dotenv/config";
import jwt from 'jsonwebtoken'


//Crear firma token

const crearToken = (usuario, secreta, expiresIn) => {
  const {id, email, nombre} = usuario;

  return jwt.sign({id, email, nombre}, secreta, {expiresIn})

}

const resolvers = {
  Query: {
    obtenerProyectos: async (_, {}, ctx) => {
      const proyectos = await Proyecto.find({creador: ctx.id})

      return proyectos
    },

    obtenerTareas: async (_, {input}, ctx) => {
      const tareas = await Tarea.find({creador: ctx.id}).where('proyecto').equals(input.proyecto)

      return tareas
    }
  },

  Mutation: {
    crearUsuario: async (_, {input}) => {
       const {email, password} = input

       const existeUsuario = await Usuario.findOne({email})

       //SI existe usuario

       if(existeUsuario){
        throw new Error('El usuario ya esta registrado')
       }

       try {

        //hashear passwor

        const salt = await bcrypt.genSalt(10);
        input.password = await bcrypt.hash(password, salt);

        const nuevoUsuario = new Usuario(input)

       

        await nuevoUsuario.save();

        return 'Usuario creado correctamente'
       } catch (error) {
        console.log(error)
       }
    },

    autenticarUsuario: async (_, {input}) => {
       const {email, password} = input

       //Si el usuario existe
       const existeUsuario = await Usuario.findOne({email})

        if(!existeUsuario){
        throw new Error('El usuario no existe')
       }

       //Sie el password es correcto

       const passwordCorrecto = await bcrypt.compare(password, existeUsuario.password)

      if(!passwordCorrecto){
        throw new Error('Password incorrecto')
      }

       // Dar accesso a la app

       return {
        token: crearToken(existeUsuario, process.env.SECRET, "4hr")
       }
    },


    nuevoProyecto: async (_, {input}, ctx) => {

      console.log('Desde Resolver', ctx)

      try {
        const proyecto = new Proyecto(input)

        //asociar el creador

        proyecto.creador = ctx.id

        const resultado = await proyecto.save()

        return resultado

      } catch (error) {
        console.log(error)
      }
    },
    actualizarProyecto : async (_, {id, input}, ctx) => {
      //Revisar si el proyecto existo o no

      let proyecto = await Proyecto.findById(id)

      if(!proyecto) {
        throw new Error('Proyecto no encontrado')
      }

      console.log(ctx.id)

      //Revisar que si la persona que trata de editarlo, es el creador
      if(proyecto.creador.toString() !== ctx.id){
        throw new Error('No tienes las credenciales para editar')
      }


      //Guardar el proyecto

      proyecto = await Proyecto.findByIdAndUpdate({_id: id}, input, {new: true})

      return proyecto
    },
    eliminarProyecto: async (_, {id}, ctx) => {
      //Revisar si el proyecto existo o no

      let proyecto = await Proyecto.findById(id)

      if(!proyecto) {
        throw new Error('Proyecto no encontrado')
      }


      //Revisar que si la persona que trata de editarlo, es el creador
      if(proyecto.creador.toString() !== ctx.id){
        throw new Error('No tienes las credenciales para editar')
      }

      //Eliminar
      await Proyecto.findOneAndDelete({_id : id})
      return 'Proyecto eliminado'    
    },
    nuevaTarea: async (_, {input}, ctx) => {
          try {
              const tarea = new Tarea(input)
              tarea.creador = ctx.id

              const resultado = await tarea.save()

              return resultado
          } catch (error) {
            
          }
    },
    actualizarTarea: async (_, {id, input, estado}, ctx) => {
      // Si la tarea existe o no

      let tarea = await Tarea.findById(id)

      if(!tarea){
        throw new Error("tarea no encontrada")
      }

      //Si la persona que edita es el creador

      if(tarea.creador.toString() !== ctx.id){
        throw new Error("no tienes las crewdenciales para editar")
      }

      //asiganr estado

      input.estado = estado;

      //Guardar y retonar la tarea

      tarea = await Tarea.findOneAndUpdate({_id : id}, input, {new: true})

      return tarea


    },
    eliminarTarea: async (_, {id}, ctx) => {
      //Revisar si la tarea existo o no

      let tarea = await Tarea.findById(id)

      if(!tarea) {
        throw new Error('Tarea no encontrado')
      }

     

      //Revisar que si la persona que trata de editarlo, es el creador
      if(tarea.creador.toString() !== ctx.id){
        throw new Error('No tienes las credenciales para editar')
      }

      //Eliminar
      await Tarea.findOneAndDelete({_id : id})
      return 'Tarea eliminada'    
    }
  }
};

export default resolvers