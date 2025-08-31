import { collection, addDoc, query, orderBy, getDocs, limit, where, updateDoc, doc, deleteDoc} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
async function getSearchHistory() {
    const historyList = document.getElementById("history-list");
    historyList.innerHTML = ""; 

    try {
        const q = query(collection(window.db, "searchedCities"), orderBy("timestamp", "desc"),limit(5));
        const querySnapshot = await getDocs(q);
    
        querySnapshot.forEach((doc) => {
            const cityName = doc.data().name;
            

            const listItem = document.createElement("li");
            listItem.textContent = cityName;
            listItem.addEventListener("click", () => {
                checkWeather(cityName);
            });
            historyList.appendChild(listItem);
        });
    } catch (e) {
        console.error("❌ Error loading search history: ", e);
    }
}

window.onload = function() {
    getSearchHistory();
};

const apiKey ="7baf07ed1631410c416bfae0a09a93dd";  
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";

const searchBox = document.querySelector(".search input");
const searchBtn = document.querySelector(".search button");
const weatherIcon = document.querySelector(".weather-icon");

async function checkWeather(city){
    const response = await fetch(apiUrl + city + `&appid=${apiKey}`);

    if(response.status == 404){
        document.querySelector(".error").style.display = "block";
        document.querySelector(".weather").style.display = "none";
    }else{
        var data = await response.json();


        document.querySelector(".city").innerHTML = data.name;
        document.querySelector(".temp").innerHTML = Math.round(data.main.temp) + "°C";
        document.querySelector(".humidity").innerHTML = data.main.humidity + "%";
        document.querySelector(".wind").innerHTML = data.wind.speed + "km/h";

        if(data.weather[0].main == "Clouds"){
            weatherIcon.src = "images/clouds.png";
        }
        else if(data.weather[0].main == "Clear"){
            weatherIcon.src = "images/clear.png";
        }    
        else if(data.weather[0].main == "Rain"){
            weatherIcon.src = "images/rain.png";
        }
        else if(data.weather[0].main == "Drizzle"){
            weatherIcon.src = "images/drizzle.png";
        }     
        else if(data.weather[0].main == "Mist"){
            weatherIcon.src = "images/mist.png";
        } 

        document.querySelector(".weather").style.display = "block";
        document.querySelector(".error").style.display = "none";

        await saveCity(data.name);
        await getSearchHistory();

    }

}
async function saveCity(cityName) {
    try {
        const citiesCol = collection(window.db, "searchedCities");
        const q = query(citiesCol, where("name", "==", cityName));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const docRef = querySnapshot.docs[0].ref;
            await updateDoc(docRef, { timestamp: new Date() });
            console.log("✅ City updated:", cityName);
        } else {
            await addDoc(citiesCol, {
                name: cityName,
                timestamp: new Date()
            });
            console.log("✅ City saved:", cityName);
        }

        const allQ = query(citiesCol, orderBy("timestamp", "desc"));
        const allSnap = await getDocs(allQ);

        let count = 0;
        for (const d of allSnap.docs) {
            count++;
            if (count > 5) {
                await deleteDoc(d.ref);
                console.log("🗑️ Deleted old city:", d.data().name);
            }
        }
    } catch (e) {
        console.error("❌ Error saving city: ", e);
    }
}

searchBtn.addEventListener("click", ()=> {
    const city = searchBox.value;
    if(city){
        checkWeather(city);
    }
})