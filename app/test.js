import AsyncStorage from "@react-native-async-storage/async-storage"

const Saveuser = () => {
    const user = {
        mobile: "0770398718",
        name: "Thishan",
    }

    AsyncStorage.setItem("user",JSON.stringify(user));
}

Saveuser();