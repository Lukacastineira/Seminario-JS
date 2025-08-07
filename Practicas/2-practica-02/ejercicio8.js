/*
function  total(prices, amounts) {
    let total = 0;


     Object.entries(prices).forEach(([Key,price]) => {
        total += price * amounts [Key];
     });

    return total;
}   
    es correcto pero si no tienen exactamente las mismas keys da mal.
*/ 

function total(prices, amounts) {
    let total = 0;

    Object.keys(amounts).forEach(key => { // hace un for each con las variables del objeto prices 
        if (key in prices) { // si en prices esta el key de ese producto en la cantidad que llevo, entra al if y lo suma
            total += prices[key] * amounts[key]; // guardo el total de la cuenta que es precio de ese producto por la cantidad que llevo.
        }
    });

    return total;
}



    var  prices  = {
         MILK: 48.90,
         BREAD: 90.50,
         BUTTER: 130.12
    };


    var  amounts  = {
         MILK: 1,
         BREAD: 0.5,
         BUTTER: 0.2
    }

    var  amounts2  = {
         BREAD: 1.5
    };
    

    console.log(typeof  prices);
    console.log(prices.BREAD);
    console.log(amounts["MILK"]);

    console.log(total(prices,amounts)) 

    console.log(total(prices, amounts2));