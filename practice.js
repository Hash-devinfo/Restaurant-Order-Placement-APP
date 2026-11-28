// // OOP






// // Simple class and objects
// class Restaurant {
//     constructor (name, city){
//         this.name=name;
//         this.city=city
//     }
// getInfo(){
//     return`${this.name} is in ${this.city}`
// };
// }
// // Object
// const r1= new Restaurant("Monal", "Islamabad")
// const r2= new Restaurant("TOT", "lahore")

// console.log(r1.getInfo())
// console.log(r2.getInfo())


// const user = {
//   name: "Hashir",
//   role: "Developer",
//   greet() {
//     return `Hi, I'm ${this.name}`;
//   },
// };
// console.log(user.greet());

//  const animal = {
//   speak() {
//     return `${this.name} makes a sound`;
//   },
// };

// const dog = Object.create(animal);
// dog.name = "Tommy";
// dog.speak();

// console.log(dog.speak());

// class User{
//     constructor(name, role){
//         this.name= name
//         this.role= role
//         this.createdAt= new Date()
//         console.log("Constructor run automitacallt when nwe object is created")
//     }
// }

// const u1= new User("khuram", "Ustad")
// const u2= new User("Hash","Shagrid")

// console.log(u1, u2)


class BankAccount {
  #balance = 0;          

  deposit(amount) {
    if (amount <= 0) throw new Error("Invalid amount");
    this.#balance += amount;
  }

  withdraw(amount) {
    if (amount > this.#balance) throw new Error("Insufficient funds");
    this.#balance -= amount;
  }

  get balance() {        
    return this.#balance;
  }
}

const acc = new BankAccount();
acc.deposit(1000);
console.log("deposit",acc.balance)
acc.withdraw(500)
console.log("Withdrawl",acc.balance)
