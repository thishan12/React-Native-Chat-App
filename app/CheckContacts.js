import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, StatusBar, Pressable, ScrollView, TextInput } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Button from '../Components/Button';
import { router } from 'expo-router';
import * as Contacts from 'expo-contacts';
import { Alert } from 'react-native';
import { Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlashList } from '@shopify/flash-list';

const plusimg = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727931823/cvixwvyqvw3vq0w5vmqf.gif" };
const profile1 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932336/meixx1s2av8bs6ebshkp.jpg" };
const profile2 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932357/eladzmhtgohtewt8puhc.jpg" };
const profile3 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932357/tcu0abj62xptrg0ocezs.jpg" };
const profile4 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932358/ei4xaaekdrnvwtb20zui.jpg" };
const chaticon = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1728097712/o5mrbwdwkwieklt0x07a.gif" };
const call = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1728097441/fynqcxhn1xzgltod5c3s.gif" };
const networkpath = `http://192.168.8.103:8080`


export default function CheckContacts() {

    const [contacts, setContacts] = useState([]);
    const [checkcontacts, setCheckContacts] = useState([]);
    const [number, setNumber] = useState("");

    useEffect(() => {
        console.log("useEffect: Fetching contacts...");
        const fetchContacts = async () => {
            const { status } = await Contacts.requestPermissionsAsync();
            console.log("Contacts permission status:", status);

            if (status === 'granted') {
                const { data } = await Contacts.getContactsAsync({
                    fields: [Contacts.Fields.PhoneNumbers],
                });

                const simplifiedContacts = data.map(contact => ({
                    name: contact.name,
                    phone: contact.phoneNumbers && contact.phoneNumbers.length > 0 ? contact.phoneNumbers[0].number : null,
                })).filter(contact => contact.phone !== null);

                setContacts(simplifiedContacts);
            } else {
                console.log("Permission not granted");
            }
        };

        fetchContacts();
    }, []);

    useEffect(() => {

        if (contacts.length === 0) {
            console.log("No contacts available for checking.");
            return;
        }

        const CheckContacts = async () => {
            const contactsJson = JSON.stringify(contacts);

            try {
                let response = await fetch("http://192.168.8.103:8080/Chatter/CheckContacts", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: contactsJson,
                });


                if (response.ok) {
                    let json = await response.json();

                    if (json.success) {
                        setCheckContacts(json.matchingContacts);
                    } else {
                        console.log("Error", json.message);
                    }
                } else {
                    console.log("Error", "Network response was not ok.");
                }
            } catch (error) {
                console.log("Error", "Network request failed: " + error.message);
            }
        };

        CheckContacts();
    }, [contacts]);

    useEffect(() => {

        const saveCheckContacts = async () => {
            try {
                await AsyncStorage.setItem("contacts", JSON.stringify(checkcontacts));
                console.log("Contacts saved to AsyncStorage:", checkcontacts);
            } catch (error) {
                console.log("Error saving to AsyncStorage:", error);
            }
        };

        if (checkcontacts.length > 0) {
            saveCheckContacts();
        } else {
            console.log("No contacts to save.");
        }
    }, [checkcontacts]);

    const openAddContact = () => {
        const url = 'content://contacts/people/';
        Linking.openURL(url)
            .catch(err => Alert.alert("Error", "Unable to open add contact page: " + err.message));
    };

    const filteredContacts = checkcontacts.filter(contact =>
        contact.name.toLowerCase().includes(number.toLowerCase())
    );

    return (

        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="light-content" backgroundColor="#246BFD" />

            <View style={styles.container}>
                <View style={styles.header}>
                    <Ionicons
                        name={"arrow-back"}
                        size={23}
                        color={"black"}
                        onPress={() => {
                            router.replace("home")
                        }}
                    />
                    <Text style={styles.text1}>Your Contacts On Chatter</Text>
                </View>
                <Pressable onPress={openAddContact} style={{ marginTop: 20, marginBottom: 20, width: "90%", flexDirection: "row", columnGap: 20, alignItems: "center" }}>
                    <View style={styles.addcontact}>
                        <Ionicons name={"add"} size={23} color={"white"} />
                    </View>
                    <Text style={{ fontSize: 17, }}>Add New Contact</Text>
                </Pressable>
                <View style={styles.header}>
                    <TextInput style={styles.input1} placeholder='Search Contacts' keyboardType='default' onChangeText={(number1) => { setNumber(number1) }} />
                </View>


                <View style={styles.subcontainer}>


                    <FlashList
                        data={filteredContacts}
                        renderItem={({ item }) =>
                            <Pressable onPress={async () => {
                                await AsyncStorage.setItem('userId',JSON.stringify(item));
                                router.push("singlechat");}}>
                                <View style={styles.contactbody}>
                                    <View style={styles.story}>
                                        {item.Image_Found ? (
                                            <Image source={`${networkpath}${item.avatar_image_url}`} style={styles.profileimg} />
                                        ) : (
                                            <Text style={styles.contactbodytext1}>{item.avatar_letters}</Text>
                                        )}
                                    </View>
                                    <View style={styles.contactbodytext}>
                                        <Text style={styles.contactbodytext1}>{item.name}</Text>
                                        <Text style={styles.contactbodytext2}>
                                            {item.phone}
                                        </Text>
                                    </View>
                                </View>
                            </Pressable>


                        }
                        estimatedItemSize={200}
                    />
                </View>
            </View>
        </SafeAreaView>

    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#246BFD", // Ensure the SafeAreaView has the same color as the status bar
    },
    scrollview1: {
        width: "100%"
    },
    input1: {
        width: "100%",
        height: 50,
        fontSize: 15,
        backgroundColor: "#f7f7f7",
        borderRadius: 20,
        paddingStart: 10,
    },
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
    },
    story: {
        width: 60,
        height: 60,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100,
        backgroundColor: "#8baffb",
        borderStyle: "solid",
        borderColor: "white",
        borderWidth: 3,
    },
    addcontact: {
        width: 60,
        height: 60,
        backgroundColor: '#246BFD',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
    contactbodytext: {
        marginLeft: 15,
        rowGap: 3,
    },
    contactbodytext1: {
        fontSize: 20,
        fontWeight: "600"
    },
    contactbodytext2: {
        fontSize: 16,
        fontWeight: "400"
    },
    subcontainer: {
        flex: 1,
        width: "100%",
        paddingLeft: 20,
        paddingRight: 20,
        paddingBottom: 20,
        marginTop: 10,

    },
    contactbody: {
        flexDirection: "row",
        width: "100%",
        alignItems: "center",
        paddingTop: 10,
        paddingBottom: 10,
    },

    toggleBtnContainer: {
        position: 'absolute',
        bottom: 20,
        right: 30,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    getStartedBtn: {
        width: 60,
        height: 60,
        backgroundColor: '#246BFD',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
    chatIcon: {
        width: 40,
        height: 40,
        tintColor: '#fff',
    },
    header: {
        flexDirection: "row",
        marginBottom: 10,
        width: "90%",
        alignItems: "center",
        marginTop: 20,
        columnGap: 20,
    },
    header1: {
        flex: 1,
        flexDirection: "row",
        columnGap: 10,
        alignItems: "center",
    },
    text1: {
        fontSize: 25,
        color: "black",
        fontWeight: "bold"
    },
    text2: {
        fontSize: 35,
        fontFamily: "Font2",
        color: "white",
    },
    text3: {
        fontSize: 35,
        fontFamily: "Font2",
        color: "black"
    },
    text4: {
        fontSize: 22,
        color: "black"
    },
    text5: {
        fontSize: 15,
        fontWeight: "bold",
    },
    storyadd: {
        width: 90,
        height: 90,
        borderRadius: 100,
        backgroundColor: "white",
        justifyContent: "center",
        alignItems: "center",
    },
    plusimg: {
        width: 50,
        height: 50,
    },

    profileimg: {
        width: 60,
        height: 60,
        borderRadius: 100,
    },
    subcontainer1: {
        flex: 5,
        width: "100%",
        backgroundColor: "white",
        borderTopStartRadius: 60,
        borderTopEndRadius: 60,
        justifyContent: "center",
        alignItems: "center",
        rowGap: 12,
    },
    subcontainer3: {
        flex: 5,
        width: "100%",
        backgroundColor: "#246BFD",
        justifyContent: "center",
        alignItems: "center",
        rowGap: 12,
    },

    text: {
        color: "#ffffff",
    },
    logoimg: {
        width: 320,
        height: 320,
    },
    navicons: {
        justifyContent: "center",
        alignItems: "center",
        rowGap: 5,
    },
    naviconsplus: {
        backgroundColor: "#246BFD",
        width: 55,
        height: 55,
        borderRadius: 100,
        justifyContent: "center",
        alignItems: "center",
        marginTop: -25
    },
    chaticon: {
        width: 40,
        height: 40,
    }
});
