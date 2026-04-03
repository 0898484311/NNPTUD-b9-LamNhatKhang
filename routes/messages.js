var express = require('express');
var router = express.Router();
let messageModel = require('../schemas/messages');
let { checkLogin } = require('../utils/authHandler');
let multer = require('multer');
let path = require('path');
let mongoose = require('mongoose');

let storageSetting = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/")
    },
    filename: function (req, file, cb) {
        let ext = path.extname(file.originalname);
        let name = Date.now() + "-" + Math.round(Math.random() * 2000_000_000) + ext;
        cb(null, name);
    }
});
let uploadFile = multer({ storage: storageSetting, limits: { fileSize: 5 * 1024 * 1024 } });

// GET / - lấy message cuối cùng của mỗi user mà user hiện tại nhắn tin hoặc nhắn cho user
router.get('/', checkLogin, async function(req, res, next) {
    try {
        let currentUserId = req.user._id;
        
        let messages = await messageModel.aggregate([
            {
                $match: {
                    $or: [
                        { from: currentUserId },
                        { to: currentUserId }
                    ]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["$from", currentUserId] },
                            "$to",
                            "$from"
                        ]
                    },
                    lastMessage: { $first: "$$ROOT" }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "contactUser"
                }
            },
            {
                $unwind: "$contactUser"
            },
            {
                $project: {
                    "contactUser.password": 0,
                    "contactUser.resetPasswordToken": 0,
                    "contactUser.resetPasswordTokenExp": 0
                }
            }
        ]);
        
        res.status(200).send(messages);
    } catch(err) {
        res.status(400).send({ message: err.message });
    }
});

// GET /:userID - lấy toàn bộ message giữa user hiện tại và userID
router.get('/:userID', checkLogin, async function(req, res, next) {
    try {
        let currentUserId = req.user._id;
        let otherUserId = req.params.userID;
        
        if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
             return res.status(400).send({ message: "Invalid user ID" });
        }

        let messages = await messageModel.find({
            $or: [
                { from: currentUserId, to: otherUserId },
                { from: otherUserId, to: currentUserId }
            ]
        }).sort({ createdAt: 1 });
        
        res.status(200).send(messages);
    } catch(err) {
        res.status(400).send({ message: err.message });
    }
});

// POST / - post nội dung. if file -> type: file, text: file path. else -> type: text, text: body text.
router.post('/', checkLogin, uploadFile.single('file'), async function(req, res, next) {
    try {
        let currentUserId = req.user._id;
        let toUser = req.body.to;
        
        if (!toUser) {
            return res.status(400).send({ message: "Missing 'to' user parameter" });
        }
        
        if (!mongoose.Types.ObjectId.isValid(toUser)) {
             return res.status(400).send({ message: "Invalid 'to' user ID" });
        }
        
        let type = 'text';
        let text = req.body.text || '';
        
        if (req.file) {
            type = 'file';
            text = req.file.path.replace(/\\/g, '/');
        }
        
        if (type === 'text' && !text) {
             return res.status(400).send({ message: "Message text is required when no file is uploaded" });
        }

        let newMessage = new messageModel({
            from: currentUserId,
            to: toUser,
            messageContent: {
                type: type,
                text: text
            }
        });
        
        await newMessage.save();
        res.status(201).send(newMessage);
    } catch(err) {
        res.status(400).send({ message: err.message });
    }
});

module.exports = router;
