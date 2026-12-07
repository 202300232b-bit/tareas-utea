import { Tarea } from '../models';

export type AuthStackParamList = {
  LoginRegistro: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  FormularioTarea: { tarea?: Tarea } | undefined;
};
