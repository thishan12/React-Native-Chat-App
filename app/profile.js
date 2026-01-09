import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, Text, View, TouchableWithoutFeedback, ScrollView, Alert } from 'react-native';
import Button from '../Components/Button';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { FontAwesome } from '@expo/vector-icons';
import DateTimePicker from 'react-native-ui-datepicker';
import dayjs from 'dayjs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';


const profileimg = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727744382/tcax3ptwbdnvumgnfa3t.gif" };

export default function Profile() {

    const [image, setImage] = useState(null);
    const [name, setName] = useState(null);
    const [nikname, setNikname] = useState(null);
    const [date, setDate] = useState(dayjs());
    const [about, setAbout] = useState(null);
    const [email, setEmail] = useState(null);
    const [password, setPassword] = useState(null);
    const [passwordvisually, setPasswordvisually] = useState(true);

    const pickImageAsync = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        } else {
            alert('You did not select any image.');
        }
    };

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

    const handleInputChange = (setStateFunction, text) => {
        setStateFunction(text === '' ? null : text);
    };



    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollViewContainer}>
                <View style={styles.container2}>
                    <View style={styles.fieldscontainer}>
                        <View style={styles.profimgview}>
                            <Image source={image == null ? profileimg : { uri: image }} style={image != null ? { width: 160, height: 160, borderRadius: 100 } : styles.profileimg} />
                            <Pressable onPress={pickImageAsync} style={styles.imgchooser}>
                                <FontAwesome name='pencil' color={"white"} size={16} />
                            </Pressable>
                        </View>

                        {/* Input Fields with Icons on the Right */}
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.inputfields}
                                value={name}
                                placeholder='Full Name'
                                onChangeText={(text) => handleInputChange(setName, text)}
                            />
                            <FontAwesome name="user" size={20} color={name != null ? "#246BFD" : "#cfcece"} style={styles.icon} />
                        </View>

                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.inputfields}
                                placeholder='Nick Name'
                                value={nikname}
                                onChangeText={(text) => handleInputChange(setNikname, text)}
                            />
                            <FontAwesome name="user-o" size={20} color={nikname != null ? "#246BFD" : "#cfcece"} style={styles.icon} />
                        </View>


                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.inputfields}
                                placeholder='About'
                                value={about}
                                onChangeText={(text) => handleInputChange(setAbout, text)}
                            />
                            <FontAwesome name="info-circle" size={20} color={about != null ? "#246BFD" : "#cfcece"} style={styles.icon} />
                        </View>

                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.inputfields}
                                placeholder='Email'
                                value={email}
                                onChangeText={(text) => handleInputChange(setEmail, text)}
                            />
                            <FontAwesome name="envelope" size={18} color={email != null ? "#246BFD" : "#cfcece"} style={styles.icon} />
                        </View>

                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.inputfields}
                                placeholder='Password'
                                secureTextEntry={passwordvisually}
                                value={password}
                                onChangeText={(text) => handleInputChange(setPassword, text)}
                            />
                            <FontAwesome name={!passwordvisually ? "eye" : "eye-slash"} onPress={() => { setPasswordvisually((pre) => !passwordvisually) }} size={20} color={password != null ? "#246BFD" : "#cfcece"} style={styles.icon} />
                        </View>
                    </View>

                    <Button title={"Continue"} func={async () => {


                        try {

                            if (name == null) {
                                Alert.alert("Warning", "Please fill your Name")
                            } else if (password == null) {
                                Alert.alert("Warning", "Please fill your Password")
                            } else {
                                const mobile = await AsyncStorage.getItem('mobile');
                                const countrycode = await AsyncStorage.getItem('countrycode');

                                if (mobile !== null && countrycode !== null) {
                                    
                                    let formdata = new FormData();
                                    formdata.append("mobile", mobile);
                                    formdata.append("name", name);
                                    formdata.append("nickname", nikname);
                                    formdata.append("password", password);
                                    formdata.append("about", about);
                                    formdata.append("email", email);
                                    formdata.append("countrycode", countrycode);
                                    if (image != null) {
                                        formdata.append("image", {
                                            uri: image, 
                                            name: 'photo.jpg',
                                            type: 'image/png'
                                        });
                                    }


                                    try {
                                        console.log("Requesting");

                                        let response = await fetch("http:/192.168.8.103:8080/Chatter/SignUp", {
                                            method: "POST",
                                            body: formdata, 
                                        });

                                        if (response.ok) {
                                            let json = await response.json();
                                            if (json.success) {
                                                AsyncStorage.setItem("user", JSON.stringify(json.user));
                                                AsyncStorage.setItem("isSignup", "true");
                                                router.replace("/Fingerprint")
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

                        } catch (error) {

                            console.log('Error fetching mobile number:', error);
                        }
                    }} />

                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 22,
    },
    scrollViewContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    container2: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fieldscontainer: {
        width: "100%",
        justifyContent: 'center',
        alignItems: 'center',
        rowGap: 25,
        flex: 7,
        marginBottom: 20,
    },
    profimgview: {
        width: 160,
        height: 160,
        borderRadius: 100,
        backgroundColor: "#f7f7f7",
        justifyContent: "center",
        alignItems: "center",
        position: 'relative',
    },
    profileimg: {
        width: 110,
        height: 110,
    },
    imgchooser: {
        width: 28,
        height: 28,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#246BFD",
        borderRadius: 10,
        position: 'absolute',
        top: 10,
        right: 10,
    },
    inputContainer: {
        width: "100%",
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#f7f7f7",
        borderRadius: 35,
        paddingStart: 10,
        paddingEnd: 10,
    },
    inputfields: {
        flex: 1,
        height: 50,
        fontSize: 18,
        justifyContent: 'center',
        backgroundColor: "#f7f7f7",
        borderRadius: 35,
        paddingLeft: 15,
    },
    icon: {
        marginRight: 10,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        width: 300,
        padding: 20,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
    },
});
