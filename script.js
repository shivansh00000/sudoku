
function makeGrid(){
    let box = document.querySelector('.box') ;
    for(let i=0 ; i<9 ; i++){
        let sub = document.createElement('div') ;
        sub.classList.add('sub') ;
        for(let j=0 ; j<9 ; j++){
            let small = document.createElement('div') ;
            small.classList.add('small');
            sub.appendChild(small) ;
        }
        box.appendChild(sub) ;
    }
}
function isValid(i, j, x, matrix){
    for(let k=0 ; k<9 ; k++){
        if(matrix[i][k]==x) return false ;
    }
    for(let k=0 ; k<3 ; k++){
        for(let l=0 ; l<3 ; l++){
            if(matrix[k+Math.floor(i/3)*3][l+Math.floor(j/3)*3]==x) return false ;
            if(matrix[k*3+i%3][l*3+j%3]==x) return false ; 
        }
    }
    return true ;
}
function generate(){
    function tempGen(i, j, complete){
        if(i==9) return true ;
        if(j==9) return tempGen(i+1, 0, complete) ;
        let s = new Set() ;
        while(s.size!=9){
            let x = Math.floor(Math.random() * 9) + 1 ;
            if(!s.has(x) && isValid(i,j,x, complete)){
                complete[i][j] = x ;
                if(tempGen(i,j+1,complete)) return true ;
            }
            s.add(x) ;
        }
        complete[i][j] = -1 ;
        return false ;
    }

    let complete = Array.from({ length: 9 }, () => Array(9).fill(-1));
    tempGen(0,0,complete);
    return complete ;
}

function afterRemove(complete, count){
    function isSolvable(){
        let x = 0 ;
        function temp(i,j){
            if(i==9) {
                x++ ;
                return ;
            }
            if(j==9){
                temp(i+1,0) ;
                return ;
            }
            if(sudoku[i][j]!=-1) {
                temp(i,j+1) ;
                return ;
            }
            for(let a=1 ; a<10 ; a++){
                if(isValid(i,j,a,sudoku)){
                    sudoku[i][j]= a ;
                    temp(i,j+1) ;
                    sudoku[i][j]= -1 ;
                }
            }
        }
        temp(0,0) ;
        if(x==1) return true ;
        return false ;
    }
    function remove(){
        if(removed.size==count) return ;
        let i = Math.floor(Math.random() * 9) ;
        let j = Math.floor(Math.random() * 9) ;
        if(removed.has(`${i},${j}`)){
            remove() ;
            return ;
        }
        let t = sudoku[i][j] ;
        sudoku[i][j] = -1 ;
        if(isSolvable()){
            removed.add(`${i},${j}`) ;
            remove() ;
        }
        else sudoku[i][j] = t ;
        remove() ;
    }
    let sudoku = structuredClone(complete) ;
    let removed = new Set() ;
    remove() ;
    return sudoku ;
}

function display(){
    function userMoves(){
        let currNum ; let prev ;
        nums.forEach(n =>{
            if(numCount[n.textContent]==9) return ;
            n.addEventListener('click', ()=>{
                if(currNum) currNum.classList.remove('currNum') ;
                currNum = n ;
                n.classList.add('currNum') ;
                smalls.forEach((small) =>{
                    small.classList.remove('selectedNum') ;
                    if(prev) prev.classList.remove('markedNum') ;
                    if(currNum && small.textContent == currNum.textContent) small.classList.add('selectedNum') ;
                }) ;
            }) ;
        }) ;
        smalls.forEach((small,idx) =>{
            small.addEventListener('click' ,()=>{
                let i = Math.floor(idx/9) ; 
                let j = idx%9 ; 
                if(currNum){
                    let a = currNum.textContent-'0' ;
                    if(small.classList.contains('fixedNum')) return ;
                    if(isValid(i, j, a, sudoku)){
                        if(prev) prev.classList.remove('markedNum') ;
                        sudoku[i][j] = a;
                        numCount[a]++ ;
                        numCount[0]++ ;
                        if(numCount[a]==9){
                            nums[a-1].classList.add('allDone') ;
                        }
                        if(numCount[0]==81){
                            let alert = document.createElement('div') ;
                            alert.classList.add('alerts') ;
                            alert.textContent = 'CONGRATS! You solved the puzzle :)';
                            body.appendChild(alert) ;
                        }
                        small.classList.add('selectedNum') ;
                        small.classList.add('markedNum') ;
                        prev = small ;
                        writeOnGrid() ;
                    }
                    else{
                        let alert = document.createElement('div') ;
                        alert.classList.add('alerts') ;
                        alert.textContent = 'WRONG! You missed :(';
                        body.appendChild(alert) ;
                        setTimeout(() => {
                            alert.remove() ;
                        }, 1200);
                    }
                }
                else{
                    let alert = document.createElement('div') ;
                    alert.classList.add('alerts') ;
                    alert.textContent = 'Select a number first!';
                    body.appendChild(alert) ;
                    setTimeout(() => {
                        alert.remove() ;
                    }, 1200);
                }
            }) ;
        })
    }
    function writeOnGrid(){
        for(let i=0 ; i<9 ; i++){
            for(let j=0 ; j<9 ; j++){
                smalls[i*9+j].textContent = sudoku[i][j] == -1 ? "" : sudoku[i][j];
            }
        }
    }
    
    let smalls = document.querySelectorAll('.small') ;
    let nums = document.querySelectorAll('.num') ;
    smalls.forEach(small=>{
        small.className = "small";
    });

    nums.forEach(num=>{
        num.classList.remove("allDone");
        num.classList.remove("currNum");
    });
    let alerts = document.querySelector('.alerts') ;
    if(alerts) alerts.remove() ;
    let body = document.querySelector('body');
    let c = generate() ;
    let sudoku = afterRemove(c, difficulty.value-0) ; 
    let numCount = [0,0,0,0,0,0,0,0,0,0] ;
    for(let i=0 ; i<9 ; i++){
        for(let j=0; j<9 ; j++) if(sudoku[i][j]!=-1){
            numCount[sudoku[i][j]]++ ;
            numCount[0]++ ;
        }
    }
    writeOnGrid() ;
    smalls.forEach(small=>{
        if(!small.textContent) small.classList.add('userNum') ;
        else small.classList.add('fixedNum') ;
    })
    userMoves() ;
}

function themeChange(){
    let theme = document.querySelector("#theme");

    theme.addEventListener("change", () => {
        document.documentElement.className = "";

        if(theme.value == "0"){
            document.documentElement.classList.add("dark-theme");
        }
        else if(theme.value == "1"){
            document.documentElement.classList.add("light-theme");
        }
        else if(theme.value == "2"){
            document.documentElement.classList.add("neon-theme");
        }
        else{
            document.documentElement.classList.add("coffee-theme");
        }
    });
}

makeGrid() ;
let difficulty = document.querySelector('#difficulty') ;
let reset = document.querySelector('.reset') ;
display() ;
themeChange() ;
difficulty.addEventListener("change", display ) ;
reset.addEventListener("click", display ) ;