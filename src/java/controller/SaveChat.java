package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import entity.Chat;
import entity.Chat_Status;
import entity.User;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.Date;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.HibernateUtil;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

@WebServlet(name = "SaveChat", urlPatterns = {"/SaveChat"})
public class SaveChat extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseJson = new JsonObject();
        responseJson.addProperty("success", false);

        Session session = null;
        Transaction transaction = null;

        try {
            session = HibernateUtil.getSessionFactory().openSession();
            transaction = session.beginTransaction();

            JsonObject jsonobj = gson.fromJson(req.getReader(), JsonObject.class);

            String loggedUserId = jsonobj.get("LoggodUserId").getAsString();
            String userId = jsonobj.get("Userid").getAsString();
            String message = jsonobj.get("Message").getAsString();

            System.out.println("Logged User ID: " + loggedUserId);
            System.out.println("User ID: " + userId);
            System.out.println("Message: " + message);

           
            if (loggedUserId.isEmpty() || userId.isEmpty() || message.isEmpty()) {
                responseJson.addProperty("message", "User ID or message cannot be empty.");
            } else {
                Criteria criteria = session.createCriteria(User.class);
                criteria.add(Restrictions.eq("id", Integer.parseInt(loggedUserId)));
                User fromUser = (User) criteria.uniqueResult();

                Criteria criteria2 = session.createCriteria(User.class);
                criteria2.add(Restrictions.eq("id", Integer.parseInt(userId)));
                User toUser = (User) criteria2.uniqueResult();

                if (fromUser != null && toUser != null) {
                    // Create a new Chat object
                    Chat chat = new Chat();
                    chat.setMessage(message);
                    chat.setFrom_user(fromUser);
                    chat.setTo_user(toUser);
                    chat.setDate_time(new Date());

                    // Get chat status
                    Chat_Status chatstatus = (Chat_Status) session.get(Chat_Status.class, 1);
                    chat.setChat_status(chatstatus);

                    // Save chat to database
                    session.save(chat);
                    transaction.commit();

                    responseJson.addProperty("success", true);
                    responseJson.addProperty("message", "Message saved successfully.");
                } else {
                    responseJson.addProperty("message", "User not found.");
                }
            }
        } catch (Exception e) {
            if (transaction != null) {
                transaction.rollback(); // Roll back on error
            }
            e.printStackTrace();
            responseJson.addProperty("message", "Error occurred while saving message: " + e.getMessage());
        } finally {
            if (session != null) {
                session.close(); // Ensure session is closed
            }
        }

        resp.setContentType("application/json");
        resp.getWriter().write(gson.toJson(responseJson));
    }
}
