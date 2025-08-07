let  a  =  1;
 let  b  =  true;
 let  c  =  "Hola";
 let  d  =  null;
 let  e;
 let  f  =  2n  **  60n;
 let  g  =  new  Date();
 let  h  = [1,2,3,4];
 let  i  =  'Hola';
 let  j  = { x: 2.0, y: -3.6 };
 let  k  = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

 console.log(typeof  a); // number

 console.log(typeof  b);  // boolean

 console.log(typeof  c); // string

 console.log(typeof  d); // object?

 console.log(typeof  e); // undefined

 console.log(typeof  f); // bigint  (numero grande)

 console.log(typeof  g); // object (Date es objeto)

 console.log(typeof  h); // object (arrays son objetos)

 console.log(typeof  i); // string 
 
 console.log(typeof  j); // object

 console.log(typeof  k); // object 