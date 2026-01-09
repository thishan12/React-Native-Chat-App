import React, { useEffect, useState } from "react";
import { Alert, Modal, StatusBar, StyleSheet, Text, View, Animated } from "react-native";
import Button from "../Components/Button";
import { Image } from "expo-image";
import * as LocalAuthentication from 'expo-local-authentication';
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

const profileimg = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727921053/vskrukswqlpsbxd4uedb.gif" };
const successfingerprint = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727921067/wawjfvsvntwziuodgejj.gif" };
const loading = require("../assets/Images/loading.png");

export default function Fingerprint() {
    const [id, setId] = useState('');
    const [isFingerPrintSupported, setIsFingerPrintSupported] = useState(false);
    const [model, setModel] = useState(false);
    const [isProcessing, setIsProcessing] = useState(true);


    useEffect(() => {
        const checkHardware = async () => {
            const compatible = await LocalAuthentication.hasHardwareAsync();
            setIsFingerPrintSupported(compatible);
        };
        checkHardware();
    }, []);


    useEffect(() => {
        const fetchUserId = async () => {
            try {
                const userData = await AsyncStorage.getItem('user');
                if (userData) {
                    const user = JSON.parse(userData);
                    setId(user.id); 
                } else {
                    Alert.alert("Warning", "User Not Found");
                }
            } catch (error) {
                console.error('Error retrieving user data from AsyncStorage:', error);
            }
        };
        fetchUserId();
    }, []); 

    const handleFingerprintAuth = async () => {
        if (isProcessing) {
            setIsProcessing(false);
    
            const biometricRecords = await LocalAuthentication.isEnrolledAsync();
            if (!biometricRecords) {
                Alert.alert('No biometric records', 'Please set up biometrics on your device.', [
                    { text: 'OK', onPress: () => setIsProcessing(true) }
                ]);
                return;
            }
    
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Authenticate with your fingerprint',
                fallbackLabel: 'Use Password or Pattern',
            });
    
            if (result.success) {
                try {
                    let response = await fetch(`http://192.168.8.103:8080/Chatter/BioMetrics?Id=${id}`, {
                        method: "GET",
                    });
    
                    if (response.ok) {
                        let json = await response.json();
    
                        if (json.success) {
                            // Store user details and image info in separate keys
                            await AsyncStorage.setItem("user", JSON.stringify(json.user));
                            await AsyncStorage.setItem("imageInfo", JSON.stringify(json.image_info));
    
                            setModel(true);
                            setTimeout(() => {
                                setModel(false);
                                setIsProcessing(true);
    
                                if (json.user) {
                                    router.replace("/home");
                                }
                            }, 4000);
                        } else {
                            Alert.alert("Error", json.message);
                        }
                    } else {
                        const errorText = await response.text();
                        Alert.alert("Error", "Network response was not ok: " + errorText);
                    }
                } catch (error) {
                    Alert.alert("Error", "Network request failed: " + error.message);
                }
            } else {
                Alert.alert("Error Message", "Your Biometric is Not Correct", [
                    { text: 'OK', onPress: () => setIsProcessing(true) }
                ]);
            }
        }
    };
    

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="white" />
            <View style={styles.view1}>
                <Text style={styles.text1}>Add a Fingerprint to make your account more secure</Text>
                <Image source={profileimg} style={styles.image1} />
                <Text style={styles.text1}>Please put your finger on the fingerprint scanner to Continue.</Text>
            </View>
            <View style={styles.view2}>
                <Button title={"Skip"} func={() => { router.push("/home") }} clr={"#246BFD"} bg={"#ccdcfc"} />
                <Button title={"Continue "} func={handleFingerprintAuth} />
            </View>
            <Modal
                visible={model}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModel(false)}
            >
                <StatusBar barStyle="light-content" backgroundColor="rgba(0, 0, 0, 0.5)" />
                <View style={[styles.modalOverlay, { paddingTop: StatusBar.currentHeight || 0 }]}>
                    <View style={styles.modalOverla2}>
                        <Image source={successfingerprint} style={styles.image2} />
                        <Text style={styles.text2}>Your account is ready to use. You will be redirected to the Homepage in a couple of seconds</Text>
                    </View>
                </View>
            </Modal>
        </View>
    );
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
    image1: {
        width: 270,
        height: 270
    },
    view2: {
        flexDirection: "row",
        flex: 1,
        width: "100%",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 10
    },
    text1: {
        color: "gray",
        fontSize: 19,
        textAlign: "center",
        fontWeight: "semibold",
    },
    text2: {
        color: "black",
        fontSize: 19,
        textAlign: "center",
        fontWeight: "semibold",
    },
    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalOverla2: {
        width: 280,
        height: 380,
        backgroundColor: "white",
        borderRadius: 40,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    image2: {
        width: 190,
        height: 190
    },
    image3: {
        width: 100,
        height: 100
    }
});
