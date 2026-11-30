import { useId } from "react"

export default function Bonjour() {
  const password = useId();


  
  return ( 
//     <>
// <password/>

    
//   <h1>Bonjour {password}   aa {password  + 1}</h1> 
//   </>
<div>
   <Bonjour></Bonjour>
  <label>
  Mot de passe :
  <input
    type="password"
    aria-describedby="password-hint"
  />
</label>
<p id="password-hint">
  {password}
  Le mot de passe doit contenir au moins 18 caractères
</p>
</div>
  
)
    

}

export function password(){
  return (
    <>
    <Bonjour></Bonjour>
  <label>
  Mot de passe :
  <input
    type="password"
    aria-describedby="password-hint"
  />
</label>
<p id="password-hint">
  {password}
  Le mot de passe doit contenir au moins 18 caractères
</p>
</>
)
}