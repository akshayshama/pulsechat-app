const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    maxlength: 100,
    validate: {
      validator: function (v) {
        if (this.type === 'group') return v && v.length > 0;
        return true;
      },
      message: 'Group room name is required',
    },
  },
  type: {
    type: String,
    enum: ['direct', 'group'],
    required: true,
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  lastMessage: {
    content: String,
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    timestamp: Date,
  },
}, { timestamps: true });

roomSchema.methods.toJSON = function () {
  return {
    _id: this._id,
    name: this.name,
    type: this.type,
    members: this.members,
    createdBy: this.createdBy,
    lastMessage: this.lastMessage,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('Room', roomSchema);
