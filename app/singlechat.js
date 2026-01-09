import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, StatusBar, ScrollView, TextInput, Pressable, Keyboard } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlashList } from '@shopify/flash-list';

const profile1 = { uri: "https://res.cloudinary.com/ds5sq9y4h/image/upload/v1727932336/meixx1s2av8bs6ebshkp.jpg" };
const networkpath = `http://192.168.8.103:8080`;

export default function CheckContacts() {

    const [incomingMessages, setIncomingMessages] = useState([]);
    const [sendMessage, setSendMessage] = useState("");
    const [userIds, setUserId] = useState(null);
    const [selectUser, setSelectuser] = useState({});
    const [loggeduser, setloggeduser] = useState(null);
    const [isIdsFetched, setIsIdsFetched] = useState(false);
    const [saved, isSaved] = useState(false);
    const scrollViewRef = useRef(null);

    useEffect(() => {
        const fetchUserId = async () => {
            try {
                const userId = await AsyncStorage.getItem('userId');
                const loggeduserData = await AsyncStorage.getItem("user");

                if (loggeduserData) {
                    const user = JSON.parse(loggeduserData);
                    setloggeduser(user.id);
                }
                const clickUser = JSON.parse(userId);
                setSelectuser(clickUser);
                if (userId) {
                    setUserId(clickUser.other_user_id);
                }

                setIsIdsFetched(true);
            } catch (error) {
                console.error('Failed to load user ID:', error);
            }
        };

        fetchUserId();
    }, []);


    useEffect(() => {
        const loadMessages = async () => {
            if (loggeduser && userIds) {
                try {
                    let response = await fetch(`http://192.168.8.103:8080/Chatter/LoadSingleChat?LoggodUserId=${loggeduser}&UserId=${userIds}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                    });
                    if (response.ok) {
                        const json = await response.json();
                        if (json.success) {
                            setIncomingMessages(json.incoming_messages);
                        } else {
                            console.error("Failed to load messages:", json.message);
                        }
                    } else {
                        console.error("Response not OK:", response.statusText);
                    }
                } catch (error) {
                    console.error("Error loading messages:", error.message);
                }
            }
        };

        if (isIdsFetched) {
            loadMessages(); 
            const intervalId = setInterval(loadMessages, 5000); 
            return () => clearInterval(intervalId);
        }
    }, [isIdsFetched, loggeduser, userIds, saved]);

    
    const sendMessgesToServer = async () => {
        if (loggeduser && userIds) {
            const dat = {
                LoggodUserId: loggeduser,
                Userid: userIds,
                Message: sendMessage,
            };
            console.log(dat);
            try {
                let response = await fetch(`http://192.168.8.103:8080/Chatter/SaveChat`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dat)
                });
                if (response.ok) {
                    const json = await response.json();
                    if (json.success) {
                        setSendMessage(null);
                        isSaved(true);
                        Keyboard.dismiss();
                    } else {
                        console.error("Failed to send message:", json.message);
                    }
                } else {
                    console.error("Response not OK:", response.statusText);
                }
            } catch (error) {
                console.error("Error sending message:", error.message);
            }
        }
    };

    useEffect(() => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({ animated: true });
        }
    }, [incomingMessages]);

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="light-content" backgroundColor="#246BFD" />
            <View style={styles.container}>
                <View style={styles.header}>
                    <Ionicons
                        name={"arrow-back"}
                        size={23}
                        color={"white"}
                        onPress={() => router.replace("home")}
                    />
                    <View style={styles.profileContainer}>
                        {
                            (selectUser.Image_Found) ? (<Image source={`${networkpath}${selectUser.avatar_image_url}`} style={styles.profileImg} />) : <View style={styles.ProfileText}>
                                <Text style={{ fontSize: 30, color: "black" }}>{typeof selectUser.name === 'string' && selectUser.name.length > 2 ? selectUser.name.slice(0, 2).toUpperCase() : 'N/A'}</Text>
                            </View>
                        }

                    </View>
                    <View>
                        <Text style={styles.userName}>{selectUser.name ? selectUser.name : selectUser.phone}</Text>
                        <Text style={styles.userStatus}>{selectUser.other_user_status == 1 ? "Online" : "Offline"}</Text>
                    </View>
                </View>
                <FlashList
                    data={incomingMessages}
                    renderItem={({item}) => 
                        (item.chat === "incomming") ? (
                            <View style={styles.messageContainerLeft}>
                                {item.Image_Found ? (
                                    <Image source={{ uri: `${networkpath}${item.avatar_image_url}` }} style={[styles.messageProfileImg, { margin: 10 }]} />
                                ) : (
                                    <View style={styles.messageProfileText}>
                                        <Text style={{ fontSize: 30, color: "black" }}>{item.avatar_letters}</Text>
                                    </View>
                                )}
                                <View style={styles.messageContent}>
                                    <Text style={styles.messageText}>{item.message}</Text>
                                    <View style={styles.messageInfo}>
                                        <Text style={styles.messageDate}>{item.date}</Text>
                                        <Text style={styles.messageStatus}>{item.chat_status}</Text>
                                    </View>
                                </View>
                            </View>
                        ) : (
                            <View  style={styles.messageContainerRight}>
                                <View style={styles.messageContent}>
                                    <Text style={styles.messageText}>{item.message}</Text>
                                    <View style={styles.messageInfo}>
                                        <Text style={styles.messageStatus}>{item.chat_status}</Text>
                                        <Text style={styles.messageDate}>{item.date}</Text>
                                    </View>
                                </View>
                                {item.Image_Found ? (
                                    <Image source={{ uri: `${networkpath}${item.avatar_image_url}` }} style={[styles.messageProfileImg, { marginLeft: 10 }]} />
                                ) : (
                                    <View style={styles.messageProfileText}>
                                        <Text style={{ fontSize: 30, color: "black" }}>{item.avatar_letters}</Text>
                                    </View>
                                )}
                            </View>
                        )
                    }
                    estimatedItemSize={200}
                />

                <View style={styles.sendMessageView}>
                    <TextInput
                        style={styles.sendMessageInput}
                        value={sendMessage}
                        onChangeText={setSendMessage} placeholder='Type Anything'
                    />
                    <Pressable style={styles.sendMessagePressable} onPress={sendMessgesToServer}>
                        <Ionicons color={"white"} size={18} name='send' />
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#246BFD",
    },
    container: {
        flex: 1,
        backgroundColor: "white",
    },
    scrollView: {
        width: "100%",
    },
    header: {
        flexDirection: "row",
        padding: 10,
        backgroundColor: "#246BFD",
        alignItems: "center",
        columnGap: 5,
    },
    profileContainer: {
        width: 50,
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 50,
        backgroundColor: "#8baffb",
        marginRight: 10,
    },
    profileImg: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    userName: {
        fontSize: 20,
        color: "white",
        fontWeight: "bold",
    },
    userStatus: {
        fontSize: 14,
        color: "#c6d6f9",
    },
    messageContainerLeft: {
        flexDirection: "row",
        padding: 10,
        alignItems: "center",
        justifyContent: "flex-start",
    },
    sendMessageView: {
        width: "100%",
        height: 70,
        marginBottom: 15,
        paddingTop: 10,
        flexDirection: "row",
        columnGap: 10,
        justifyContent: "center"
    },
    sendMessageInput: {
        width: "78%",
        height: 60,
        marginBottom: 15,
        backgroundColor: "#eaf4f4",
        borderRadius: 30,
        paddingStart: 20,
        paddingEnd: 20
    },
    sendMessagePressable: {
        width: 60,
        height: 60,
        backgroundColor: "#246BFD",
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 30,
    },
    messageContainerRight: {
        flexDirection: "row",
        padding: 10,
        alignItems: "center",
        justifyContent: "flex-end",
    },
    messageProfileImg: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    messageProfileText: {
        width: 40,
        height: 40,
        borderRadius: 30,
        backgroundColor: "#8baffb",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 10
    },
    ProfileText: {
        width: 50,
        height: 50,
        borderRadius: 30,
        backgroundColor: "#8baffb",
        justifyContent: "center",
        alignItems: "center",
    },
    messageContent: {
        flex: 1,
        backgroundColor: "#eaf4f4",
        borderRadius: 10,
        padding: 10,
    },
    messageText: {
        fontSize: 14,
        color: "black",
    },
    messageInfo: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 5,
    },
    messageDate: {
        fontSize: 12,
        color: "#5f5f5f",
    },
    messageStatus: {
        fontSize: 12,
        color: "#5f5f5f",
    },
});
