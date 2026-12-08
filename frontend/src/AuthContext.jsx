import React,{createContext,useContext,useState} from 'react';
const AuthContext=createContext();
export const useAuth=()=>useContext(AuthContext);
export function AuthProvider({children}){
 const [auth,setAuth]=useState(()=>{try{return JSON.parse(sessionStorage.getItem('auth'))||{};}catch{return {};}});
 function login(data){const next={user:data.user,token:data.token,role:data.user.role};sessionStorage.setItem('auth',JSON.stringify(next));setAuth(next);}
 function logout(){sessionStorage.removeItem('auth');setAuth({});}
 return <AuthContext.Provider value={{...auth,login,logout}}>{children}</AuthContext.Provider>;
}
