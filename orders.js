const userEmail = localStorage.getItem("userEmail");

async function loadOrders(){

try{

const response = await fetch("http://localhost:5000/orders/" + userEmail);

const orders = await response.json();

const container = document.getElementById("ordersContainer");

container.innerHTML="";

if(orders.length === 0){
container.innerHTML="<h3>No Orders Found</h3>";
return;
}

orders.forEach(order=>{

const div=document.createElement("div");

div.className="order-card";

div.innerHTML=`
<p><b>Order ID:</b> ${order._id}</p>
<p><b>Total:</b> ₹${order.total}</p>
<p><b>Status:</b> ${order.status}</p>
<p><b>Date:</b> ${new Date(order.date).toLocaleString()}</p>
`;

container.appendChild(div);

});

}catch(error){

console.log(error);

}

}

loadOrders();