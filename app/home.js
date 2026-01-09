import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, StatusBar, Animated, TouchableWithoutFeedback, Pressable, TextInput, ScrollView, Alert } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import Ionicons from '@expo/vector-icons/Ionicons';
import Button from '../Components/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

const plusimg = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727931823/cvixwvyqvw3vq0w5vmqf.gif" };
const labellogo = require("../assets/Images/labellogo.png");
const profile1 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932336/meixx1s2av8bs6ebshkp.jpg" };
const profile2 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932357/eladzmhtgohtewt8puhc.jpg" };
const profile3 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932357/tcu0abj62xptrg0ocezs.jpg" };
const profile4 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932358/ei4xaaekdrnvwtb20zui.jpg" };
const chaticon = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1728097712/o5mrbwdwkwieklt0x07a.gif" };
const call = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1728097441/fynqcxhn1xzgltod5c3s.gif" };
const networkpath = `http://192.168.8.103:8080`

const Tab = createBottomTabNavigator();



const NoMessages = () => {

    return (

        <View View style={styles.subcontainer3} >
            <View style={styles.subcontainer1}>
                <Image source={require("../assets/Images/logo2 (2).png")} style={styles.logoimg} />
                <Text style={styles.text3}>No Messages</Text>
                <Text style={styles.text4}>Tap the toggle for start </Text>


                <View style={styles.toggleBtnContainer}>
                    <Pressable
                        style={styles.getStartedBtn}
                        onPress={() => { router.push("/CheckContacts") }}
                    >
                        <Image source={chaticon} style={styles.chatIcon} />
                    </Pressable>
                </View>
            </View>
        </View >
    )
};

const Messages = () => {

    const [profiles, setProfiles] = useState([]);
    const [name, setName] = useState(" ");
    const [contacts, setContacts] = useState([]);
    const [asyncUser, setAsyncUser] = useState(null); 


    useEffect(() => {
        const getCheckContacts = async () => {
            try {
                const checkcontacts = await AsyncStorage.getItem("contacts");
                if (checkcontacts !== null) {
                    const parsedContacts = JSON.parse(checkcontacts);
                    setContacts(parsedContacts);
                } else {
                    console.log("No contacts found in AsyncStorage.");
                }
            } catch (error) {
                console.log("Error retrieving contacts from AsyncStorage:", error);
            }
        };
        getCheckContacts();
    }, []);

    // Filter profiles by name or phone number
    const filterednames = profiles.filter(prof => {
        const searchField = prof.name ? prof.name : prof.phone;
        return typeof searchField === 'string' && typeof name === 'string' && searchField.toLowerCase().includes(name.trim().toLowerCase());
    });
   
    // Fetch chat data from server
    useEffect(() => {
        const UserMessages = async () => {
            try {
                const userData = await AsyncStorage.getItem('user');
                const uimage = await AsyncStorage.getItem('imageInfo');
                if (userData) {
                   
                        const user = JSON.parse(userData);
                        setAsyncUser(user); 

                    
                    
                    try {
                        let response = await fetch(`http://192.168.8.103:8080/Chatter/ChatLoad?Id=${user.id}`, {
                            method: "GET",
                        });

                        if (response.ok) {
                            let json = await response.json();
                            if (json.success) {
                                if (json.message === "No Chats") {
                                    console.log("No chats available.");
                                } else {
                                    setProfiles(json.chat_data);
                                }
                            } else {
                                console.log('Error in response:', json.message);
                            }
                        } else {
                            console.error('Network response was not ok:', response.statusText);
                        }
                    } catch (error) {
                        console.error('Error fetching chat data:', error);
                    }
                } else {
                    Alert.alert("Warning", "User Not Found");
                }
            } catch (error) {
                console.error('Error retrieving user data from AsyncStorage:', error);
            }
        };
        UserMessages();
    }, []);

    // Update profiles with matching contact names
    useEffect(() => {
        if (profiles.length > 0 && contacts.length > 0) {
            const updatedProfiles = profiles.map(profile => {
                const matchingContact = contacts.find(contact => contact.phone === profile.phone);
                return matchingContact ? { ...profile, name: matchingContact.name } : profile;
            });

            setProfiles(prevProfiles => {
                const isDifferent = JSON.stringify(prevProfiles) !== JSON.stringify(updatedProfiles);
                return isDifferent ? updatedProfiles : prevProfiles;
            });
        }
    }, [contacts, profiles]);
    return (

        <View View style={styles.subcontainer3} >
            <View style={styles.subcontainer1}>
                <View style={styles.header}>
                    <TextInput style={styles.input1} placeholder='Search Chats' keyboardType='default' onChangeText={(name) => { setName(name) }} />
                </View>
                <ScrollView style={{ width: "100%", paddingStart: 15, paddingEnd: 15 }}>
                    {filterednames.length > 0 ? (
                        filterednames.map((profile) => (
                            <Pressable onPress={async () => {
                                await AsyncStorage.setItem('userId', JSON.stringify(profile));
                                router.push("singlechat");
                            }} key={profile.other_user_id}>
                                <View style={styles.contactbody}>
                                    <View style={styles.contactstory}>
                                        {profile.Image_Found ? (
                                            <Image
                                                source={{ uri: `${networkpath}${profile.avatar_image_url}` }}
                                                style={styles.contactprofileimg}
                                                onError={() => console.log('Image failed to load')}
                                            />
                                        ) : (
                                            <Text style={{ fontSize: 30, color: "black" }}>
                                                {typeof profile.name === 'string' && profile.name.length > 2 ? profile.name.slice(0, 2).toUpperCase() : 'N/A'}
                                            </Text>
                                        )}
                                    </View>
                                    <View style={styles.contactbodytext}>
                                        <View style={styles.contactbodytext1}>
                                            <Text style={styles.contactbodytext3}>
                                                {typeof profile.name === 'string' ? profile.name : profile.phone}
                                            </Text>
                                            <Text style={styles.datetime}>{profile.date}</Text>
                                        </View>
                                        <View style={styles.contactbodytext1}>
                                            <Text style={styles.messagetext1} numberOfLines={1}>
                                                {profile.message}
                                            </Text>

                                            {profile.unread_chats > 0 ? (
                                                <View style={styles.unreadcount}>
                                                    <Text style={{ color: 'white', fontWeight: 'bold' }} numberOfLines={1}>
                                                        {profile.unread_chats.toString()}
                                                    </Text>
                                                </View>
                                            ) : null}

                                        </View>
                                    </View>
                                </View>
                            </Pressable>
                        ))
                    ) : (
                        <Text style={styles.noContactsText}>No contacts found</Text>
                    )}

                </ScrollView>

                <View style={styles.toggleBtnContainer}>
                    <Pressable
                        style={styles.getStartedBtn}
                        onPress={() => { router.push("/CheckContacts") }}
                    >
                        <Image source={chaticon} style={styles.chatIcon} />
                    </Pressable>
                </View>
            </View>
        </View >
    )
};
const Calls = () => {
    return (
        <View style={styles.subcontainer3}>
            <View style={styles.subcontainer1}>
                <Text style={styles.text3}>Chatter Calls</Text>
                <Text style={styles.text4}>Comming Soon</Text>
                <View style={styles.toggleBtnContainer}>
                    <Pressable
                        style={styles.getStartedBtn}
                        onPress={() => { console.log('Toggle button pressed!'); }}
                    >
                        <Image source={call} style={styles.chatIcon} />
                    </Pressable>
                </View>
            </View>
        </View>
    )
};

const Settings = () => {
    
    const [checked, setChecked] = useState(false);
    const [asyncUser, setAsyncUser] = useState(null); 
    const [asyncImage, setAsyncImage] = useState(null);

    const fetchDataFromAsyncStorage = async () => {
        try {
            const userData = await AsyncStorage.getItem('user');
            const uimage = await AsyncStorage.getItem('imageInfo');
    
            if (userData) {
                const user = JSON.parse(userData);
                setAsyncUser(user);
    
                if (uimage) {
                    setAsyncImage(JSON.parse(uimage));
                } else {
                    console.log("No image info found");
                }
            } else {
                console.log("No user data found");
            }
        } catch (error) {
            console.error("Error fetching data from AsyncStorage:", error);
        }
        fetchDataFromAsyncStorage
    };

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

    return (
        <View style={styles.subcontainer3}>
            <View style={styles.subcontainer1}>
                <View style={styles.container4}>
                    <ScrollView contentContainerStyle={styles.scrollViewContainer1}>
                        <View style={styles.fieldscontainer}>
                            <View style={styles.ProfileImageView1}>
                                {
                                    asyncImage && asyncImage.Image_Found?(<Image source={`${networkpath}${asyncImage.avatar_image_url}`} style={styles.ProfileImage} />):null
                                }
                                
                                <Pressable onPress={pickImageAsync} style={styles.imgchooser}>
                                    <FontAwesome name='pencil' color={"white"} size={16} />
                                </Pressable>
                            </View>

                          
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    value={""}
                                    placeholder='Full Name'
                                    onChangeText={() => { }}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    placeholder='Nick Name'
                                    value={""}
                                />
                            </View>


                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    placeholder='About'
                                    value={""}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    placeholder='Email'
                                    value={""}
                                />

                            </View>

                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    placeholder='Password'
                                    secureTextEntry={true}

                                />
                            </View>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    placeholder='Email'
                                    value={""}
                                />

                            </View>

                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.inputfields}
                                    placeholder='Password'
                                    secureTextEntry={true}

                                />
                            </View>

                            <View style={styles.rememberme}>
                                <Text style={[{ fontSize: 18, color: "black", fontWeight: "bold" }]}>Biometrics Allow</Text>
                                <Pressable
                                    style={[styles.checkboxBase, checked && styles.checkboxChecked]}
                                    onPress={() => setChecked(!checked)}>
                                    {checked && <Ionicons name="checkmark" size={20} color="white" />}
                                </Pressable>

                            </View>

                            <View style={styles.getStarted}>
                                <Pressable
                                    style={styles.getStartedbtn}
                                    onPress={() => { }}
                                >
                                    <Text
                                        style={styles.getStartedtext}
                                    >
                                        Update
                                    </Text>
                                </Pressable>
                            </View>

                        </View>


                    </ScrollView>


                </View>
            </View>
        </View>
    )
};

export default function Home() {


    return (

        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#246BFD" />
            <View style={styles.container}>
                <View style={styles.subcontainer}>
                    <View style={styles.header}>
                        <Text style={styles.text2} numberOfLines={1} ellipsizeMode='tail'>CHATTER</Text>
                    </View>
                    <View style={styles.header1}>
                        <View style={styles.storyadd}><Image source={plusimg} style={styles.plusimg} /></View>
                        <View style={styles.story}><Image source={profile1} style={styles.profileimg} /></View>
                        <View style={styles.story}><Image source={profile2} style={styles.profileimg} /></View>
                        <View style={styles.story}><Image source={profile3} style={styles.profileimg} /></View>
                        <View style={styles.story}><Image source={profile4} style={styles.profileimg} /></View>
                    </View>
                </View>
                <View style={styles.subcontainer3}>
                    <Tab.Navigator screenOptions={({ route }) => ({
                        tabBarIcon: ({ focused, color, size }) => {
                            let iconName;

                            if (route.name === 'Messages') {
                                iconName = focused ? 'chatbubble' : 'chatbubble-outline';
                            } else if (route.name === 'Calls') {
                                iconName = focused ? 'call' : 'call-outline';
                            } else if (route.name === 'Settings') {
                                iconName = focused ? 'settings' : 'settings-outline';
                            }

                            return (
                                <View style={{
                                    backgroundColor: focused ? '#9fbdfb' : '#fff',
                                    width: 70,
                                    height: 35,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    borderRadius: 25,  // Circular background
                                }}>
                                    <Ionicons name={iconName} size={size} color={color} />

                                </View>
                            );
                        },
                        tabBarActiveTintColor: '#022875',
                        tabBarInactiveTintColor: 'black',
                        tabBarShowLabel: true, // Optional: Hides labels to focus on icons only
                        tabBarLabelStyle: {
                            fontSize: 14,
                            fontWeight: "bold",
                            color: "black",
                        },
                        tabBarStyle: {
                            paddingBottom: 10,
                            paddingTop: 10,
                            height: 70,
                            width: "100%",
                            alignItems: "center",
                            justifyContent: "space-between",
                        },

                        headerShown: false,

                    })}
                    >
                        <Tab.Screen name="Messages" component={Messages} />
                        <Tab.Screen name="Calls" component={Calls} />
                        <Tab.Screen name="Settings" component={Settings} />
                    </Tab.Navigator>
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
    fieldscontainer: {
        flex: 7,
        justifyContent: "center",
        alignItems: 'center'
    },
    getStarted: {
        width: "100%",
        flexDirection: 'row',
        alignItems: 'center',
    },
    getStartedbtn: {
        width: "100%",
        height: 55,
        backgroundColor: "#246BFD",
        borderRadius: 35,
        justifyContent: "center",
        alignItems: "center",
    },
    getStartedtext: {
        fontSize: 25,
        fontFamily: "Font1",
        color: '#fff',

    },
    checkboxBase: {
        width: 25,
        height: 25,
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
    ProfileImageView1: {
        width: 100,
        height: 100,
        backgroundColor: "red",
        borderRadius: 100
    },
    rememberme: {
        width: "100%",
        height: 60,
        flexDirection: "row",
        columnGap: 10,
        alignItems: 'center',
    },
    inputContainer: {
        width: "100%",
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#f7f7f7",
        borderRadius: 35,
        margin: 10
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
    ProfileImage: {
        width: 100,
        height: 100,
        borderRadius: 100,
    },
    scrollViewContainer1: {
        width: "100%",
        justifyContent: "center",
        alignItems: "center",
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
        right: 1,
    },
    container2: {
        width: "100%",
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    contactprofileimg: {
        width: 60,
        height: 60,
        borderRadius: 100,
    },
    unreadcount: {
        width: 30,
        height: 20,
        backgroundColor: "#246BFD",
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    labellogo: {
        width: 30,
        height: 35,
    },
    contactbodytext: {
        marginLeft: 15,
        flex: 1,
        rowGap: 3,
    },
    messagetext1: {
        rowGap: 3,
        fontSize: 17,
    },
    contactbodytext1: {
        fontSize: 20,
        fontWeight: "600",
        width: "95%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",

    },
    contactbodytext2: {
        fontSize: 16,
        fontWeight: "400",
        width: "5%",
    },
    contactbodytext3: {
        fontSize: 22,
        fontWeight: "600"
    },
    contactbody: {
        flexDirection: "row",
        width: "100%",
        alignItems: "center",
        paddingTop: 10,
        paddingBottom: 10,
    },
    datetime: {
        fontSize: 13,
        color: "#5c5b5bd"
    },
    contactstory: {
        width: 70,
        height: 70,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100,
        backgroundColor: "#8baffb",
        borderStyle: "solid",
        borderColor: "white",
        borderWidth: 2,
    },
    input1: {
        width: "80%",
        height: 40,
        fontSize: 15,
        backgroundColor: "#f0eeee",
        borderRadius: 30,
        padding: 10,
        marginTop: 10,
        margin: 5,
    },
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#246BFD",
    },
    subcontainer: {
        flex: 1.5,
        width: "100%",
        paddingLeft: 20,
        paddingRight: 20,
        paddingBottom: 20,
        marginTop: 10,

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
        paddingStart: 4,
        alignItems: "center",
        columnGap: 10,
    },
    header1: {
        flex: 1,
        flexDirection: "row",
        columnGap: 10,
        alignItems: "center",
    },
    text1: {
        fontSize: 35,
        color: "white",
        fontFamily: "Font2",
    },
    text2: {
        fontSize: 40,
        fontWeight: "bold",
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
    story: {
        width: 80,
        height: 100,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 100,
        backgroundColor: "#246BFD",
        borderStyle: "solid",
        borderColor: "white",
        borderWidth: 3,
    },

    profileimg: {
        width: 70,
        height: 90,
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
    container4: {
        flex: 1,
        width: "100%",
        padding: 20,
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
