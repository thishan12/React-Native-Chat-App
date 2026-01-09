import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'



export default function Button({ title, func, clr, bg }) {
    return (

        <View style={styles.getStarted}>
            <Pressable
                style={[
                    styles.getStartedbtn,
                    bg ? { backgroundColor: bg } : null
                ]}
                onPress={func}
            >
                <Text
                    style={[
                        styles.getStartedtext,
                        clr ? { color: clr } : null
                    ]}
                >
                    {title}
                </Text>
            </Pressable>
        </View>
    )
}

const styles = StyleSheet.create({
    getStarted: {
        width: "100%",
        flex: 1,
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
    },
    getStartedtext: {
        fontSize: 25,
        fontFamily: "Font1",
        color: '#fff',

    },
})