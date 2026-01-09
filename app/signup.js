import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import Button from "../Components/Button";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import CountryCodeDropdownPicker from "react-native-dropdown-country-picker";
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from "expo-font";
import { Link, router } from "expo-router";
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import AsyncStorage from "@react-native-async-storage/async-storage";


const logopath = require("../assets/Images/Logo.png");

//recoverycode JX47LD7JT7MUWN9MU1NB46YU

function isValidPhoneNumber(phoneNumber, countryCode) {

    const phone = parsePhoneNumberFromString(phoneNumber, countryCode);
    return phone ? phone.isValid() : false;

}

export default function Signup() {

    const [selected, setSelected] = useState('+94');
    const [country, setCountry] = useState('');
    const [phone, setPhone] = useState('');
    const [checked, setChecked] = useState(false);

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

    const [loaded, error] = useFonts({
        "Font1": require("../assets/Fonts/Fredoka_Condensed-Regular.ttf"),
        "Font2": require("../assets/Fonts/Pacifico-Regular.ttf"),
        "Font3": require("../assets/Fonts/PlaywriteDEGrund-Regular.ttf"),
    });

    useEffect(() => {
        if (loaded) {
            SplashScreen.hideAsync();
        }
    }, [loaded, error]);

    return (
        <View style={styles.container}>
            <View style={styles.view1}>
                <Image source={logopath} style={styles.logo} />
                <Text style={styles.heading}>Create New Account</Text>

                <CountryCodeDropdownPicker
                    selected={selected}
                    setSelected={setSelected}
                    setCountryDetails={setCountry}
                    phone={phone}
                    setPhone={setPhone}
                    countryCodeTextStyles={{ fontSize: 13 }}
                />

            </View>

            <View style={styles.getStarted}>
                <View style={styles.rememberme}>
                    <Pressable
                        style={[styles.checkboxBase, checked && styles.checkboxChecked]}
                        onPress={() => setChecked(!checked)}>
                        {checked && <Ionicons name="checkmark" size={20} color="white" />}
                    </Pressable>
                    <Text style={[{ fontSize: 14, color: "black", fontWeight: "normal" }]}>Chatter is a free communication platfform. So before the start you need to agree with out terms and conditions. </Text>
                </View>

                <Pressable style={styles.getStartedbtn} onPress={async () => {

                    if (isValidPhoneNumber(selected+phone)) {
                        try {
                            await AsyncStorage.setItem('mobile', phone);
                            await AsyncStorage.setItem('countrycode', selected);
                        } catch (error) {
                            
                            console.log('Error saving mobile number:', error);
                        }
                        if(checked){
                              router.replace("/profile")
                        }else{
                            Alert.alert("Warning","You need to agree with our terms and conditions");
                        }
                     
                    } else {
                        Alert.alert("Warning","Invalid Phone Number");
                    }
                }}>
                    <Text style={styles.getStartedtext}>Sign up</Text>
                </Pressable>
                <View style={styles.view2}>
                    <Text style={[{ fontSize: 17 }]}>Already have an account?</Text>
                    <Link href={"/signin"}><Text style={[{ fontSize: 17, color: "#246BFD", fontWeight: "bold" }]}> Sign in</Text></Link>
                </View>

            </View>
        </View>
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
        flex: 1.5,
        flexDirection: "column",
        rowGap: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    view2: {
        flexDirection: "row"
    },
    rememberme: {
        width: "100%",
        flexDirection: "row",
        columnGap: 10,
        justifyContent: 'center',
        alignItems: 'center',
        paddingStart: 10,
        paddingEnd: 10,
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
