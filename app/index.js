import React, { useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, useColorScheme, Alert} from 'react-native';
import * as SplashScreen from "expo-splash-screen";
import Swiper from 'react-native-swiper';
import Button from '../Components/Button';
import { useFonts } from 'expo-font';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Imagepathing1 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727648259/lufcuymnrxpzyr940hya.gif" };
const Imagepathing2 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727645361/jz7j2mytaq76keevivue.gif" };
const Imagepathing3 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727646117/qrr5dbdcmlctztaiakds.gif" };

export default function WelcomeSlider() {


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


    const colorScheme = useColorScheme();

    const backgroundColor = colorScheme === 'dark' ? '#181A20' : '#FFFFFF';
    const color = colorScheme === 'dark' ? '#FFFFFF' : '#000000';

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
            
            <View style={styles.slider}>
                <View style={styles.container1}>
                    <Swiper style={styles.wrapper} showsButtons={false} autoplay autoplayTimeout={6} activeDotStyle={styles.dotstyle}>
                        <View style={styles.slide}>
                            <Image source={Imagepathing1} style={styles.image} />
                            <View style={styles.content}>
                                <Text style={[styles.title, { color }]}>Effortless and Instantaneous Real-Time Chat for Seamless Communication.</Text>
                                <Text style={[styles.description, { color }]}>
                                    Connect with friends, colleagues, or customers instantly. Our real-time chat feature ensures smooth and fast messaging for a better communication experience.
                                </Text>
                                <TouchableOpacity style={styles.button}>
                                    <Text style={styles.buttonText}>Learn More</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        {/* You can add more slides here if needed */}
                        <View style={styles.slide}>
                            <Image source={Imagepathing2} style={styles.image} />
                            <View style={styles.content}>
                                <Text style={[styles.title, { color }]}>Comprehensive User Security with Advanced Encryption and Privacy Protection.</Text>
                                <Text style={[styles.description, { color }]}>
                                    We protect your data with the latest encryption technologies. Your conversations, personal information, and credentials are safe with us.
                                </Text>
                                <TouchableOpacity style={styles.button}>
                                    <Text style={styles.buttonText}>Learn More</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.slide}>
                            <Image source={Imagepathing3} style={styles.image} />
                            <View style={styles.content}>
                                <Text style={[styles.title, { color }]}>Instant Media Sharing for Enhanced Communication.</Text>
                                <Text style={[styles.description, { color }]}>
                                    Share images, voice notes, and videos effortlessly. Stay connected and interactive with our easy-to-use media-sharing feature.
                                </Text>
                                <TouchableOpacity style={styles.button}>
                                    <Text style={styles.buttonText}>Learn More</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Swiper>
                </View>
            </View>
            <Button title={"Get Started"} func={() => {
                router.replace("signin")
            }} />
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
    container1: {
        flex: 1,
        paddingHorizontal: 10,
    },
    dotstyle: {
        width: 24,
    },
    wrapper: {
        height: '100%',
    },
    slide: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    slider: {
        width: "100%",
        flex: 7,
    },
    image: {
        width: '100%',
        height: 300,
    },
    content: {
        padding: 16,
        alignItems: 'center',
        zIndex: 5,
    },
    title: {
        fontSize: 24,
        textAlign: 'center',
        fontFamily: "Font1"
    },
    description: {
        fontSize: 16,
        textAlign: 'center',
        marginVertical: 5,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#246BFD',
        borderRadius: 20,
        padding: 10,
        marginTop: 8,
    },
    buttonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        marginRight: 5,
    },

});

