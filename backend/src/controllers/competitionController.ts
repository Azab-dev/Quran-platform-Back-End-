import { Request, Response } from 'express';
import Competition from '../models/Competition';
import User from '../models/User';
import Transaction, { ITransactionDocument } from '../models/Transaction';

// @desc    إنشاء مسابقة جديدة
// @route   POST /api/competitions
// @access  Private/Admin
export const createCompetition = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
      return;
    }

    const { title, description, type, pointsReward, maxParticipants, startDate, endDate } = req.body;

    const competition = await Competition.create({
      title,
      description,
      type,
      pointsReward,
      maxParticipants,
      startDate,
      endDate,
      status: new Date() >= new Date(startDate) ? 'registration_open' : 'upcoming',
      createdBy: (req as any).user._id,
      participants: []
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المسابقة بنجاح',
      data: { competition }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المسابقة',
      error: error.message
    });
  }
};

// @desc    الحصول على جميع المسابقات
// @route   GET /api/competitions
// @access  Public
export const getAllCompetitions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter: any = {};
    if (status) filter.status = status;
    if (type) filter.type = type;

    const competitions = await Competition.find(filter)
      .populate('createdBy', 'name')
      .sort({ startDate: -1 })
      .limit(Number(limit))
      .skip(skip);

    const total = await Competition.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        competitions,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
          limit: Number(limit)
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المسابقات',
      error: error.message
    });
  }
};

// @desc    الحصول على مسابقة واحدة
// @route   GET /api/competitions/:id
// @access  Public
export const getCompetitionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const competition = await Competition.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('participants.userId', 'name avatar grade');

    if (!competition) {
      res.status(404).json({
        success: false,
        message: 'المسابقة غير موجودة'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { competition }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات المسابقة',
      error: error.message
    });
  }
};

// @desc    الاشتراك في مسابقة
// @route   POST /api/competitions/:id/join
// @access  Private
export const joinCompetition = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!(req as any).user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
      return;
    }

    const competition = await Competition.findById(req.params.id);

    if (!competition) {
      res.status(404).json({
        success: false,
        message: 'المسابقة غير موجودة'
      });
      return;
    }

    if (competition.status !== 'registration_open' && competition.status !== 'upcoming') {
      res.status(400).json({
        success: false,
        message: 'التسجيل في المسابقة غير متاح'
      });
      return;
    }

    if (competition.maxParticipants && competition.participants.length >= competition.maxParticipants) {
      res.status(400).json({
        success: false,
        message: 'المسابقة ممتلئة'
      });
      return;
    }

    const alreadyJoined = competition.participants.some(
      p => p.userId.toString() === (req as any).user!._id.toString()
    );

    if (alreadyJoined) {
      res.status(400).json({
        success: false,
        message: 'أنت مشترك بالفعل في هذه المسابقة'
      });
      return;
    }

    competition.participants.push({
      userId: (req as any).user._id,
      joinedAt: new Date()
    });

    await competition.save();

    res.status(200).json({
      success: true,
      message: 'تم الاشتراك في المسابقة بنجاح',
      data: {
        competition: {
          _id: competition._id,
          title: competition.title,
          participantsCount: competition.participants.length
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في الاشتراك',
      error: error.message
    });
  }
};

// @desc    تسجيل نتيجة مشارك
// @route   PUT /api/competitions/:id/score
// @access  Private/Admin
export const recordScore = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, score } = req.body;

    const competition = await Competition.findById(req.params.id);

    if (!competition) {
      res.status(404).json({
        success: false,
        message: 'المسابقة غير موجودة'
      });
      return;
    }

    const participant = competition.participants.find(
      p => p.userId.toString() === userId
    );

    if (!participant) {
      res.status(404).json({
        success: false,
        message: 'المستخدم غير مشترك في المسابقة'
      });
      return;
    }

    participant.score = score;
    await competition.save();

    // ترتيب المشاركين حسب الدرجات
    competition.participants.sort((a, b) => (b.score || 0) - (a.score || 0));
    
    competition.participants.forEach((p, index) => {
      p.rank = index + 1;
    });

    await competition.save();

    res.status(200).json({
      success: true,
      message: 'تم تسجيل النتيجة بنجاح',
      data: {
        participant: {
          userId,
          score,
          rank: participant.rank
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تسجيل النتيجة',
      error: error.message
    });
  }
};

// @desc    إنهاء مسابقة وتوزيع الجوائز
// @route   POST /api/competitions/:id/finalize
// @access  Private/Admin
export const finalizeCompetition = async (req: Request, res: Response): Promise<void> => {
  try {
    const competition = await Competition.findById(req.params.id);

    if (!competition) {
      res.status(404).json({
        success: false,
        message: 'المسابقة غير موجودة'
      });
      return;
    }

    if (competition.status === 'completed') {
      res.status(400).json({
        success: false,
        message: 'المسابقة منتهية بالفعل'
      });
      return;
    }

    competition.status = 'completed';

    // توزيع الجوائز
    for (const participant of competition.participants) {
      let points = 0;

      if (participant.rank === 1) {
        points = competition.pointsReward.first;
      } else if (participant.rank === 2) {
        points = competition.pointsReward.second;
      } else if (participant.rank === 3) {
        points = competition.pointsReward.third;
      } else {
        points = competition.pointsReward.participation;
      }

      if (points > 0) {
        const user = await User.findById(participant.userId);
        if (user) {
          const balanceBefore = user.points;
          user.points += points;
          await user.save();

          await Transaction.create({
            userId: user._id,
            type: 'points_award',
            pointsAmount: points,
            balanceBefore,
            balanceAfter: user.points,
            status: 'completed',
            description: `جائزة من مسابقة: ${competition.title}`,
            metadata: {
              competitionId: competition._id.toString(),
              rank: participant.rank
            }
          });

          participant.pointsAwarded = points;
        }
      }
    }

    await competition.save();

    res.status(200).json({
      success: true,
      message: 'تم إنهاء المسابقة وتوزيع الجوائز بنجاح',
      data: { competition }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنهاء المسابقة',
      error: error.message
    });
  }
};