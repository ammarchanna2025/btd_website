/* eslint-disable react/prop-types */
import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AppContent } from "./AppContext";

const RequireAuth = ({children}) => {
  const {user} = useContext(AppContent);

  if(!user){
      return <Navigate to='/login'/>
  }
  else{
    return children;
  }
}

export default RequireAuth