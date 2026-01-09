import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Button from "../Components/Button";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import CountryCodeDropdownPicker from "react-native-dropdown-country-picker";
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAvoidingView } from 'react-native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, router } from "expo-router";

const logopath = require("../assets/Images/Logo.png");


export default function signin() {

  const [selected, setSelected] = useState('+94');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setpassword] = useState("");

  useEffect(() => {
    const UserMessages = async () => {
        try {
            const userData = await AsyncStorage.getItem('user');

            if (userData) {
                    router.replace("/home")
            }
        } catch (error) {
            console.error('Error retrieving user data from AsyncStorage:', error);
        }
    };
    UserMessages();
}, []);


  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <View style={styles.container}>
        <View style={styles.view1}>

          <Image source={logopath} style={styles.logo} />
          <Text style={styles.heading}>Login to your Account</Text>

          <CountryCodeDropdownPicker
            selected={selected}
            setSelected={setSelected}
            setCountryDetails={setCountry}
            phone={phone}
            setPhone={setPhone}
            countryCodeTextStyles={{ fontSize: 13 }}
          />
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.inputfields}
              value={password}
              placeholder='Password'
              onChangeText={(text) => { setpassword(text) }}
            />

          </View>


          <Pressable style={styles.getStartedbtn} onPress={
            async () => {
              try {
                if (!phone) {
                  Alert.alert("Warning", "Please fill your phone");
                  return; 
                } 
                if (!password) {
                  Alert.alert("Warning", "Please fill your Password");
                  return; 
                } 
            
               
                const url = `http://192.168.8.103:8080/Chatter/SignIn?mobile=${encodeURIComponent(phone)}&password=${encodeURIComponent(password)}`;
            
                console.log("Requesting:", url); 
                let response = await fetch(url, {
                  method: "GET",
                });
            
                if (response.ok) {
                  let json = await response.json();
                  if (json.success) {
                    AsyncStorage.setItem("user", JSON.stringify(json.user));
                    AsyncStorage.setItem("isSignup", "true");
                    router.replace("/home");
                  } else {
                    Alert.alert("Error", json.message);
                  }
                } else {
                  Alert.alert("Error", "Network response was not ok.");
                }
              } catch (error) {
                Alert.alert("Error", "Network request failed: " + error.message);
              }
            }
            
            }
          >
            <Text style={styles.getStartedtext}>Sign in</Text>
          </Pressable>
          <View style={styles.getStarted}>
            <Text style={[{ fontSize: 17 }]}>Don't have an account?</Text>
            <Link href={"/signup"}><Text style={[{ fontSize: 17, color: "#246BFD", fontWeight: "bold" }]}> Sign up</Text></Link>
          </View>
        </View>


      </View>
    </KeyboardAvoidingView>
  )
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 22,
  },
  view1: {
    width: "100%",
    flex: 7,
    justifyContent: "center",
    alignItems: "center",
    rowGap: 40,
  },
  inputContainer: {
    backgroundColor: "red",
    width: "100%",
    height: 60,
    borderRadius: 30,
  },
  inputfields: {
    backgroundColor: "#f7f7f7",
    width: "100%",
    height: 60,
    borderRadius: 30,
    paddingStart: 10,
  },
  checkboxBase: {
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#246BFD',
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    backgroundColor: '#246BFD',
  },
  logo: {
    width: 160,
    height: 160,
  },
  heading: {
    fontSize: 40,
    fontFamily: "Font2",
  },
  input1: {
    width: "100%",
    height: 50,
    fontSize: 25,
    fontFamily: "Font1"
  },
  getStarted: {
    width: "100%",
    flex: 1,
    flexDirection: "row",
    columnGap: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rememberme: {
    width: "100%",
    flexDirection: "row",
    columnGap: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  getStartedbtn: {
    width: "100%",
    height: 55,
    backgroundColor: "#246BFD",
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: '#246BFD',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },
  getStartedtext: {
    fontSize: 25,
    fontFamily: "Font1",
    color: '#fff',

  },
});
