const cashInput = document.getElementById("cash");
const purchaseBtn = document.getElementById("purchase-btn");
const dueChange = document.getElementById("change-due");
const cashInDraw = document.querySelectorAll("#cashDraw span");
const dollarPrice = document.querySelector('.price span');
const totalCIDleft = document.querySelector('.sumCid span');
const printFromPage = document.getElementById("print")
let notAllowedCid = [];
let price = 3.26;

let cid = [
    ["PENNY", 1.01],
    ["NICKEL", 2.05],
    ["DIME", 3.1],
    ["QUARTER", 4.25],
    ["ONE", 90],
    ["FIVE", 55],
    ["TEN", 20],
    ["TWENTY", 60],
    ["ONE HUNDRED", 100]
];
const currency = [
    ["Penny", 0.01],
    ["Nickel", 0.05],
    ["Dime", 0.1],
    ["Quarter", 0.25],
    ["One", 1],
    ["Five", 5],
    ["Ten", 10],
    ["Twenty", 20],
    ["One Hundred", 100]
];

const fun = () => {
    if (cashInput.value === "") {
        alert("Please enter enough price")
        return;
    }

    let payment = Math.round((cashInput.value - price) * 100);

    if (payment < 0) {
        alert("Customer does not have enough money to purchase the item")
        cashInput.value = '';
        return;
    }

    if (payment === 0) {
        dueChange.textContent = "No change due - customer paid with exact cash";
        cashInput.value = '';
        return;
    }

    if (payment > 0) {
        let originalCIDSum = 0;
        for (let i = cid.length - 1; i >= 0; i--) {
            originalCIDSum += cid[i][1];
        };
        if (payment > Math.round(originalCIDSum * 100)) {
            dueChange.textContent = "Status: INSUFFICIENT_FUNDS";
            cashInput.value = ""
            return;
        }
        if (payment === Math.round(originalCIDSum * 100)) {
            dueChange.innerHTML = "Status: CLOSED";
            for (let y = cid.length - 1; y >= 0; y--) {
                if (cid[y][1] > 0) {
                    dueChange.innerHTML += `<br>${cid[y][0]}: $${cid[y][1]*100/100}`;
                    cid[y][1] = Math.round((cid[y][1]) * 100) - Math.round(Math.min((cid[y][1] / currency[y][1]) * currency[y][1], ((payment / 100) / currency[y][1]) * currency[y][1]) * 100);
                    cashInDraw[y].textContent = cid[y][1] / 100;
                }

            }
            // remaining total CID
            totalCIDleft.textContent = `$0`;
            // total custemer payment
            dueChange.innerHTML += `<br> <span style = "font-weight: 800;color: red">Total return</span>: $${payment/100}`
            cashInput.value = '';
            return;
        };
        for (let x = cid.length - 1; x >= 0; x--) {
            if (currency[x][1] > payment / 100) {
                notAllowedCid.push(cid[x][1]);
            }
        };

        let remainingCidSum = Math.round(originalCIDSum * 100) - Math.round(notAllowedCid.reduce((acc, num) => {
            return acc + num;
        }, 0) * 100);
        if (payment < Math.round(originalCIDSum * 100)) {
            if (payment > remainingCidSum) {
                dueChange.textContent = "Status: INSUFFICIENT_FUNDS";
                return;
            }
            if (payment <= remainingCidSum) {
                dueChange.innerHTML = "Status: OPEN";
                // array to store each customer payment currency
                const totalPayment = [];
                // to adjust the insufficient fund in array 
                let insufficientArray = []
                for (let i = 0; i < cid.length; i++) {
                    const heighestToLowest = cid.length - (i + 1);
                    const denominationValue = currency[heighestToLowest][1];
                    const cashInDrawValue = cid[heighestToLowest][1];
                    if (denominationValue <= payment / 100 && cashInDrawValue > 0) {
                        const toDeduct = Math.min(Math.floor((payment / 100) / denominationValue) * denominationValue, Math.floor(cashInDrawValue / denominationValue) * denominationValue);
                        // pushing the paid total currency to the array for total calc
                        totalPayment.push(toDeduct);
                        payment = (payment - Math.round(toDeduct * 100));
                        //  depositing the previous CID in array to save if it the remaining CID is in sufficient (finally the payment is not equels to zero)
                        insufficientArray.unshift(cid[heighestToLowest][1])
                        cid[heighestToLowest][1] = (Math.round(cid[heighestToLowest][1] * 100) - Math.round(toDeduct * 100)) / 100;
                        cashInDraw[heighestToLowest].textContent = cid[heighestToLowest][1];
                        dueChange.innerHTML += `<br> ${currency[heighestToLowest][0].toUpperCase()}: $${(Math.round(toDeduct*100))/100}`;
                    } else if (denominationValue > payment / 100) {
                        cid[heighestToLowest][1] = cid[heighestToLowest][1];
                        payment = payment;
                    }
                }
                if (payment !== 0) {
                    dueChange.textContent = "Status: INSUFFICIENT_FUNDS";
                    for (let i = insufficientArray.length - 1; i >= 0; i--) {
                         // keep the previous value in the CID 
                        cid[i][1] = insufficientArray[i]
                        cashInDraw[i].textContent = cid[i][1];
                       
                    }
                    // making the array empty 
                    insufficientArray = []
                    cashInput.value = "";
                    return;
                }
                // remaining total CID
                const cidRemainig = []
                for(let i = 0; i< cid.length; i++){
                  cidRemainig.push(cid[i][1]);
                }
                totalCIDleft.textContent = `$${cidRemainig.reduce((acc,currentValue)=> {return (acc*100 + currentValue*100)/100},0)}`;
                // total custemer payment
                dueChange.innerHTML+=`<br> <span style = "font-weight: 800;color: red">Total return</span>: $${totalPayment.reduce((acc, currentValue)=>{return (acc*100 + currentValue*100)/100},0)}`
                // making the array empty 
                insufficientArray = []
                 cashInput.value = '';
            }
        }
    };

};

dollarPrice.textContent = `$${price}`;

purchaseBtn.addEventListener("click", () => {
    fun();
    notAllowedCid = [];
})

// print the page
printFromPage.addEventListener("click", () => {
    // Get contents from multiple elements
    const content1 = document.getElementById("change-due").innerHTML;
    const content2 = document.getElementsByClassName("price")[0].innerHTML; // getting the element by class like an array 
    const content3 = document.getElementsByClassName("sumCid")[0].innerHTML;
    const content4 = document.getElementById("cashDraw").innerHTML;


    // Combine all contents
    const printContents = `
        <div class="print-container">
            ${content1} <br>
            ${content2} <br> 
            ${content3}
            ${content4}
        </div>
    `;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Reciept</title>
              <link rel="stylesheet" href="./styles.css">
            </head>
            <body style="text-content: center; font-size: 20px; margin-left: 390px">${printContents}</body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
});