"use client";

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ToastMessage = () => {
  return (
    <ToastContainer 
      position="top-right"
      autoClose={2000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
      toastStyle={{
        background: '#fff',
        color: '#333',
        border: '1px solid #e1e8f0',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: '600',
      }}
    />
  );
};

export default ToastMessage; 