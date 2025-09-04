$(document).ready(function() {

    let money = 100;
    let bet = 0;
    let deck = [];
    let player = [];
    let dealer = [];
    let openSecondCard = false;

    const suit = ["\u2660", "\u2665", "\u2666", "\u2663"];
    const rank = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

    //초기 화면 보이기
    show("home");
    $("#play").hide();

    //화면 보이기/숨기기
    function show(id) {
        $(".srn").hide();
        $("#" + id).show();

        if (id == "game") updateUI();
    }

    //UI 업데이트
    function updateUI() {
        $("#money").text(money);
        $("#bet").text(bet);
        $("#btn5").prop("disabled", money < bet + 5);
        $("#btn10").prop("disabled", money < bet + 10);
        $("#btnAllIn").prop("disabled", money <= bet);
    }

    //새로운 덱 생성
    function makeDeck() {
        deck = [];
        for (let r of rank) {
            for (let s of suit) {
                deck.push(r + s);
            }
        }

        //피셔 예이츠 셔플 알고리즘
        for (let i = deck.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i+1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

    }

    //계산을 위해 rank를 숫자로 변경
    function cardValue(card) {
        let rk = card.slice(0, -1);

        if (rk == "A") return 11;
        else if (rk == "J" || rk == "Q" || rk == "K") return 10;
        return parseInt(rk);
    }

    //다시봐야 함.. ace 계산 부분 확인 필요
    //카드 합 계산
    function calculateScore(hand) {
        let sum = 0;
        let aceNum = 0;

        for (let i of hand) {
            sum = sum + cardValue(i);
            if (i.startsWith("A")) aceNum++;
        }

        //합이 21 이상이라면 ace를 11로 아닌 1로써 합산하게 만듬
        while (sum > 21 && aceNum > 0) {
            sum = sum - 10;
            aceNum--;
        }
        console.log(dealer[0] + "   " + sum);
        return sum;
    }

    //카드 사진
    function renderCard(card) {
        let rk = card.slice(0, -1);
        let st = card.slice(-1);
        let stLetter = {"♠":"S","♥":"H","♦":"D","♣":"C"}[st];

        return `<img class="card" src="asset/${rk}${stLetter}.png" alt="${card}">`;
    }

    //패 보이기
    function showHand() {
        $("#playerCards").html(player.map(c => renderCard(c)).join(""));
        $("#playerScore").text(calculateScore(player));
        if (!openSecondCard) {
            $("#dealerCards").html(renderCard(dealer[0]) + `<img class="card" src="asset/BACK.png" alt="back">`);
            $("#dealerScore").text(cardValue(dealer[0]) + " + ?");
        }
        else {
            $("#dealerCards").html(dealer.map(c => renderCard(c)).join(""));
            $("#dealerScore").text(calculateScore(dealer));
        }
    }

    //Hit/Stand 버튼 활성화/비활성화
    function allowAction(on) {
        $("#btnHit").prop("disabled", !on);
        $("#btnStand").prop("disabled", !on);
    }

    //배팅 버튼 활성화/비활성화
    function allowBetting(on) {
        $("#btn5").prop("disabled", !on || money < bet + 5);
        $("#btn10").prop("disabled", !on || money < bet + 10);
        $("#btnAllIn").prop("disabled", !on || money <= bet);
        $("#startGame").prop("disabled", !on);
    }

    //배팅
    function betAction(amount) {
        if (money >= bet + amount) {
            bet += amount;
            updateUI();
        }
    }
    function allIn() {
        bet = money;
        updateUI();
    }

    //게임 진행
    function gameStart() {
        if (bet == 0) {
            alert("배팅하세요");
            return;
        }
        allowBetting(false);

        makeDeck();
        player = [deck.pop(), deck.pop()];
        dealer = [deck.pop(), deck.pop()];
        openSecondCard = false;

        $("#betting").hide();
        $("#play").show();
        allowAction(true);
        showHand();

        if (calculateScore(player) == 21) {
            openSecondCard = true;
            showHand();
            endGame();
        }
    }

    function endGame() {
        allowAction(false);

        let playerSum = calculateScore(player);
        let dealerSum = calculateScore(dealer);

        setTimeout(function() {
            if (playerSum > 21 || (dealerSum <= 21 && dealerSum > playerSum)) {
                alert("패배! 잃은 금액: $" + bet);
                money -= bet;
            }
            else if (playerSum == dealerSum) {
                alert("무승부! 금액 변동 없음");
            }
            else {
                alert("승리! 얻은 금액: $" + bet);
                money += bet;
            }
            
            bet = 0;
            updateUI();

            $("#playerCards").empty();
            $("#playerScore").empty();
            $("#dealerCards").empty();
            $("#dealerScore").empty();

            $("#play").hide();
            $("#betting").show();
            allowBetting(true);

            if (money <= 0) {
                alert("자금을 모두 잃었습니다.");
                show("home");
            }
        }, 1000);
        
    }

    function hit() {
        player.push(deck.pop());
        showHand();
        if (calculateScore(player) > 21) {
            openSecondCard = true;
            showHand();
            endGame();
        }
    }

    function stand() {
        openSecondCard = true;
        while (calculateScore(dealer) < 17) {
            dealer.push(deck.pop());
        }
        showHand();
        endGame();
    }


    //버튼 이벤트
    $("#goGame").on("click", ()=> show("game"));
    $("#goExp").on("click", ()=> show("exp"));
    $(".goHome").on("click", ()=> show("home"));
    $("#goEnd").on("click", ()=> alert("게임이 종료되었습니다."));

    $("#btn5").on("click", ()=> betAction(5));
    $("#btn10").on("click", ()=> betAction(10));
    $("#btnAllIn").on("click", ()=> allIn());

    $("#startGame").on("click", ()=> gameStart());

    $("#btnHit").on("click", ()=> hit());
    $("#btnStand").on("click", ()=> stand());

    
});