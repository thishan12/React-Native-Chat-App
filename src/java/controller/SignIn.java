/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/JSP_Servlet/Servlet.java to edit this template
 */
package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import entity.User;
import java.io.IOException;
import java.io.PrintWriter;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.HibernateUtil;
import model.Validations;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.criterion.Restrictions;

/**
 *
 * @author User
 */
@WebServlet(name = "SignIn", urlPatterns = {"/SignIn"})
public class SignIn extends HttpServlet {

  @Override
protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
    Gson gson = new Gson();
    JsonObject responseJson = new JsonObject();
    responseJson.addProperty("success", false);

    String mobile = req.getParameter("mobile");
    String password = req.getParameter("password");
    System.out.println("Mobile: " + mobile);
    System.out.println("Password: " + password);

    if (mobile == null || mobile.isEmpty()) {
        responseJson.addProperty("message", "Please fill mobile number");
    }else if (password == null || password.isEmpty()) {
        responseJson.addProperty("message", "Please fill password");
    } else if (!Validations.isPasswordValid(password)) {
        responseJson.addProperty("message", "Password wrong");
    } else {
        Session session = HibernateUtil.getSessionFactory().openSession();

        // Search for mobile
        Criteria criteria1 = session.createCriteria(User.class);
        criteria1.add(Restrictions.eq("mobile", mobile));
        criteria1.add(Restrictions.eq("password", password));

        if (!criteria1.list().isEmpty()) {
            User user = (User) criteria1.uniqueResult();
            responseJson.addProperty("message", "Success");
            responseJson.addProperty("success", true);
            responseJson.add("user", gson.toJsonTree(user));
        } else {
            responseJson.addProperty("message", "User not found");User user = (User) criteria1.uniqueResult();
            responseJson.addProperty("message", "Success");
            responseJson.addProperty("success", true);
            responseJson.add("user", gson.toJsonTree(user));
        }
    }
    
    resp.setContentType("application/json");
    resp.getWriter().write(gson.toJson(responseJson));
}

}
