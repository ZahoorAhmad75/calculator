let input = document.getElementById('inputBox');
let buttons = document.querySelectorAll('button');

let string = "";
let resultshown = false;
let arr = Array.from(buttons);

arr.forEach(button => {
    button.addEventListener('click', (e) => {
        let value = e.target.innerHTML;
        if (value == '=') {
            string = eval(string);
            input.value = string;
            resultshown = true;
        }

        else if (value == 'AC') {
            string = "";
            input.value = string;
            resultshown = false;
        }

        else if (value == 'DEL') {
            string = string.substring(0, string.length - 1);
            input.value = string;
        }
        else {
            if (resultshown) {
                string = value;
                resultshown = false;
            }
            else {
                string += value;

            }
            input.value = string;
        }
    });
});

