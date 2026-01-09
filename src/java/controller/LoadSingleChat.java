/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import entity.Chat;
import entity.Chat_Status;
import entity.User;
import entity.User_Status;
import java.io.File;
import java.io.IOException;
import java.io.PrintWriter;
import java.text.SimpleDateFormat;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.HibernateUtil;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author User
 */
@WebServlet(name = "LoadSingleChat", urlPatterns = {"/LoadSingleChat"})
public class LoadSingleChat extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        System.out.println("Requested ChatLoad servlet");
        Gson gson = new Gson();
        Session session = null;
        JsonObject responseJson = new JsonObject();
        JsonArray MessagesArray = new JsonArray();

        try {
            session = HibernateUtil.getSessionFactory().openSession();
            Transaction transaction = session.beginTransaction();

            // Get parameters from the request
            String loggedUserId = req.getParameter("LoggodUserId");
            String userId = req.getParameter("UserId");

            System.out.println("Received Logged User ID: " + loggedUserId);
            System.out.println("Received User ID: " + userId);

            if (loggedUserId == null || loggedUserId.isEmpty() || userId == null || userId.isEmpty()) {
                responseJson.addProperty("success", false);
                responseJson.addProperty("message", "User IDs are missing.");
                resp.setContentType("application/json");
                resp.getWriter().write(gson.toJson(responseJson));
                return;
            }

            // Fetch the logged user
            User loggedUser = (User) session.get(User.class, Integer.parseInt(loggedUserId));
            User otherUser = (User) session.get(User.class, Integer.parseInt(userId));

            if (loggedUser == null || otherUser == null) {
                responseJson.addProperty("success", false);
                responseJson.addProperty("message", "User not found.");
                resp.setContentType("application/json");
                resp.getWriter().write(gson.toJson(responseJson));
                return;
            }

            // Fetch messages between the logged user and the other user
            Criteria criteria = session.createCriteria(Chat.class);
            criteria.add(
                    Restrictions.or(
                            Restrictions.and(
                                    Restrictions.eq("from_user", loggedUser),
                                    Restrictions.eq("to_user", otherUser)
                            ),
                            Restrictions.and(
                                    Restrictions.eq("from_user", otherUser),
                                    Restrictions.eq("to_user", loggedUser)
                            )
                    )
            );
            criteria.addOrder(Order.asc("id")); // Order by date_time to get messages in chronological order

            List<Chat> chatList = criteria.list();
            System.out.println("Number of chats found: " + chatList.size());

            SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy, MMM dd. HH:mm");

            for (Chat chat : chatList) {
                JsonObject chatItem = new JsonObject();
                chatItem.addProperty("chat_id", chat.getId()); // Add chat ID
                chatItem.addProperty("message", chat.getMessage());
                chatItem.addProperty("date", dateFormat.format(chat.getDate_time()));

                chatItem.addProperty("message", chat.getMessage());
                chatItem.addProperty("date", dateFormat.format(chat.getDate_time()));

                // Separate incoming and outgoing messages
                if (chat.getFrom_user().getId() == loggedUser.getId()) {
                    String serverPath = req.getServletContext().getRealPath("");
                    String avatarImagePath = serverPath + File.separator + "AvatarImages" + File.separator + loggedUser.getMobile() + ".png";
                    System.out.println(avatarImagePath);
                    File avatarFile = new File(avatarImagePath);

                    chatItem.addProperty("chat", "outgoing");

                    if (avatarFile.exists()) {
                        chatItem.addProperty("Image_Found", true);
                        String imageUrl = req.getContextPath() + "/AvatarImages/" + loggedUser.getMobile() + ".png"; // Construct the image URL
                        chatItem.addProperty("avatar_image_url", imageUrl); // Send the image URL
                    } else {
                        chatItem.addProperty("Image_Found", false);
                        chatItem.addProperty("avatar_letters", loggedUser.getName().substring(0, 2).toUpperCase());
                    }
                    chatItem.addProperty("chat_status", chat.getChat_status().getName());
                    
                } else {
                    String serverPath = req.getServletContext().getRealPath("");
                    String avatarImagePath = serverPath + File.separator + "AvatarImages" + File.separator + otherUser.getMobile() + ".png";
                    System.out.println(avatarImagePath);
                    File avatarFile = new File(avatarImagePath);
                    chatItem.addProperty("chat", "incomming");

                    Chat_Status chatStatus = (Chat_Status) session.get(Chat_Status.class, 3);
                    chat.setChat_status(chatStatus);
                    session.saveOrUpdate(chat);
                    
                    if (avatarFile.exists()) {
                        chatItem.addProperty("Image_Found", true);
                        String imageUrl = req.getContextPath() + "/AvatarImages/" + otherUser.getMobile() + ".png"; // Construct the image URL
                        chatItem.addProperty("avatar_image_url", imageUrl); // Send the image URL
                    } else {
                        chatItem.addProperty("Image_Found", false);
                        chatItem.addProperty("avatar_letters", otherUser.getName().substring(0, 2).toUpperCase());
                    }
                }
                
                MessagesArray.add(chatItem); // Outgoing message
            }

            responseJson.add("incoming_messages", MessagesArray);
            responseJson.addProperty("success", true);
            transaction.commit();
        } catch (Exception e) {
            e.printStackTrace();
            responseJson.addProperty("success", false);
            responseJson.addProperty("message", "An error occurred: " + e.getMessage());
        } finally {
            if (session != null) {
                session.close();
            }
        }

        // Send the JSON response
        resp.setContentType("application/json");
        resp.getWriter().write(gson.toJson(responseJson));
    }

}
